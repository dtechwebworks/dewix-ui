import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef, StrictMode, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Choice } from "../choice/Choice.js";
import { Input } from "../input/Input.js";
import { RadioGroup } from "../radio-group/RadioGroup.js";
import { Select } from "../select/Select.js";
import { Switch } from "../switch/Switch.js";
import { Textarea } from "../textarea/Textarea.js";
import { TimePicker } from "../time-picker/TimePicker.js";
import { Form, type FormRef } from "./index.js";

afterEach(() => {
  cleanup();
});

describe("Form", () => {
  it("does not expose compound subcomponents, submits uncontrolled form values, and supports required & pattern validation", async () => {
    const record = Form as unknown as Record<string, unknown>;
    expect(record.Field).toBeUndefined();
    expect(record.Label).toBeUndefined();
    expect(record.Control).toBeUndefined();
    expect(record.Description).toBeUndefined();
    expect(record.Message).toBeUndefined();
    expect(record.Submit).toBeUndefined();
    expect(record.Fieldset).toBeUndefined();

    const onSubmit = vi.fn();
    render(
      <Form
        initialValues={{ name: "", email: "" }}
        onSubmit={onSubmit}
        submitLabel="Submit"
        fields={[
          {
            name: "name",
            label: "Name",
            description: "Full name",
            component: Input,
            componentProps: { placeholder: "Your name" },
            rules: { required: "Name is required" },
          },
          {
            name: "email",
            label: "Email",
            component: Input,
            componentProps: { placeholder: "you@example.com" },
            rules: {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email",
              },
            },
          },
        ]}
      />
    );

    const nameInput = screen.getByLabelText(/Name/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Email/i) as HTMLInputElement;

    // Submit empty -> focuses first invalid field & shows errors
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeTruthy();
      expect(screen.getByText("Email is required")).toBeTruthy();
    });
    expect(document.activeElement).toBe(nameInput);
    expect(nameInput.getAttribute("aria-invalid")).toBe("true");
    expect(nameInput.getAttribute("aria-required")).toBe("true");
    expect(onSubmit).not.toHaveBeenCalled();

    // Fill invalid email
    fireEvent.change(nameInput, { target: { value: "Jane Doe" } });
    fireEvent.change(emailInput, { target: { value: "bad-email" } });
    await waitFor(() => {
      expect(screen.getByText("Enter a valid email")).toBeTruthy();
    });

    // Fix email and submit
    fireEvent.change(emailInput, { target: { value: "jane@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Jane Doe",
        email: "jane@example.com",
      });
    });
  });

  it("supports controlled values and nested field paths", async () => {
    const onSubmit = vi.fn();
    function ControlledForm() {
      const [values, setValues] = useState({
        user: { email: "initial@dewix.dev" },
      });
      return (
        <Form
          values={values}
          onChange={setValues}
          onSubmit={onSubmit}
          submitLabel="Save"
          fields={[
            {
              name: "user.email",
              label: "User Email",
              component: Input,
              rules: { required: "Required" },
            },
          ]}
        />
      );
    }

    render(<ControlledForm />);
    const input = screen.getByLabelText(/User Email/i) as HTMLInputElement;
    expect(input.value).toBe("initial@dewix.dev");

    fireEvent.change(input, { target: { value: "updated@dewix.dev" } });
    expect(input.value).toBe("updated@dewix.dev");

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        user: { email: "updated@dewix.dev" },
      });
    });
  });

  it("supports cross-field validation and async field validation", async () => {
    const onSubmit = vi.fn();
    render(
      <Form
        mode="onBlur"
        initialValues={{ username: "", password: "", confirm: "" }}
        onSubmit={onSubmit}
        submitLabel="Register"
        fields={[
          {
            name: "username",
            label: "Username",
            component: Input,
            rules: {
              validate: async (val) => {
                await Promise.resolve();
                return val === "taken" ? "Username is taken" : true;
              },
            },
          },
          {
            name: "password",
            label: "Password",
            component: Input,
            componentProps: { type: "password" },
          },
          {
            name: "confirm",
            label: "Confirm",
            component: Input,
            componentProps: { type: "password" },
            rules: {
              validate: (val, all) =>
                val === all.password || "Passwords must match",
            },
          },
        ]}
      />
    );

    const username = screen.getByLabelText(/Username/i);
    fireEvent.change(username, { target: { value: "taken" } });
    fireEvent.blur(username);

    await waitFor(() => {
      expect(screen.getByText("Username is taken")).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: "secret123" },
    });
    const confirm = screen.getByLabelText(/Confirm/i);
    fireEvent.change(confirm, { target: { value: "mismatch" } });
    fireEvent.blur(confirm);

    await waitFor(() => {
      expect(screen.getByText("Passwords must match")).toBeTruthy();
    });
  });

  it("integrates with Select, Textarea, Choice, Switch, RadioGroup, TimePicker, and render-prop", async () => {
    const onSubmit = vi.fn();
    render(
      <Form
        initialValues={{
          role: "dev",
          bio: "",
          agree: false,
          notifications: true,
          plan: "pro",
          startTime: "09:30",
          custom: "abc",
        }}
        onSubmit={onSubmit}
        submitLabel="Save All"
        fields={[
          {
            name: "role",
            label: "Role",
            component: Select,
            componentProps: {
              options: [
                { label: "Developer", value: "dev" },
                { label: "Designer", value: "des" },
              ],
            },
          },
          { name: "bio", label: "Bio", component: Textarea },
          {
            name: "agree",
            component: Choice,
            componentProps: { type: "checkbox", label: "Accept terms" },
          },
          {
            name: "notifications",
            component: Switch,
            componentProps: { label: "Notifications" },
          },
          {
            name: "plan",
            component: RadioGroup,
            componentProps: {
              label: "Plan",
              options: [
                { label: "Free", value: "free" },
                { label: "Pro", value: "pro" },
              ],
            },
          },
          { name: "startTime", label: "Start Time", component: TimePicker },
          {
            name: "custom",
            label: "Custom",
            render: (fieldProps) => (
              <input
                aria-label="Custom Input"
                id={fieldProps.id}
                value={String(fieldProps.value ?? "")}
                onChange={fieldProps.onChange}
                onBlur={fieldProps.onBlur}
              />
            ),
          },
        ]}
      />
    );

    fireEvent.click(screen.getByLabelText("Accept terms"));
    fireEvent.change(screen.getByLabelText("Bio"), {
      target: { value: "Hello DEWIX" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save All" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        role: "dev",
        bio: "Hello DEWIX",
        agree: true,
        notifications: true,
        plan: "pro",
        startTime: "09:30",
        custom: "abc",
      });
    });
  });

  it("prevents duplicate submissions, supports server setError, and reset", async () => {
    const formRef = createRef<FormRef<{ title: string }>>();
    let resolveSubmit!: () => void;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        })
    );

    render(
      <Form
        ref={formRef}
        initialValues={{ title: "Hello" }}
        onSubmit={onSubmit}
        submitLabel="Publish"
        fields={[{ name: "title", label: "Title", component: Input }]}
      />
    );

    const submitBtn = screen.getByRole("button", { name: "Publish" }) as HTMLButtonElement;
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(submitBtn.disabled).toBe(true);
    });
    // Second click while submitting is ignored
    fireEvent.click(submitBtn);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit();
    await waitFor(() => {
      expect(submitBtn.disabled).toBe(false);
    });

    // Server-side error via ref
    formRef.current?.setError("title", "Title already exists");
    await waitFor(() => {
      expect(screen.getByText("Title already exists")).toBeTruthy();
    });

    // Reset restores initial value and clears errors
    formRef.current?.setValue("title", "Changed");
    formRef.current?.reset();
    await waitFor(() => {
      expect((screen.getByLabelText("Title") as HTMLInputElement).value).toBe("Hello");
      expect(screen.queryByText("Title already exists")).toBeNull();
    });
  });

  it("supports sections, direct styling props, StrictMode, and SSR", () => {
    const { container } = render(
      <StrictMode>
        <Form
          gap="24px"
          padding="16px"
          style={{ padding: "20px" }}
          initialValues={{ city: "" }}
          showSubmit={false}
          sections={[
            {
              legend: "Address",
              fields: [{ name: "city", label: "City", component: Input }],
            },
          ]}
        />
      </StrictMode>
    );

    const formEl = container.querySelector("form") as HTMLFormElement;
    expect(formEl.style.gap).toBe("24px");
    expect(formEl.style.padding).toBe("20px");

    const html = renderToString(
      <Form
        initialValues={{ name: "SSR" }}
        fields={[{ name: "name", label: "SSR Name", component: Input }]}
      />
    );
    expect(html).toContain("SSR Name");
  });
});
