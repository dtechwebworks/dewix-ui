import { withTheme } from "../../theme/withTheme.js";
import { Skeleton as SkeletonBase } from "./Skeleton.js";
import { SkeletonGroup as SkeletonGroupBase } from "./SkeletonGroup.js";
export const Skeleton = withTheme(SkeletonBase, "Skeleton");
export const SkeletonGroup = withTheme(SkeletonGroupBase, "SkeletonGroup");
export {
  ArticleSkeleton,
  CardSkeleton,
  ChatSkeleton,
  GridSkeleton,
  ListSkeleton,
  ProductSkeleton,
  ProfileSkeleton,
  TableSkeleton
} from "./compositions/index.js";
export type {
  ArticleSkeletonProps,
  CardSkeletonProps,
  ChatMessageConfig,
  ChatSkeletonProps,
  GridSkeletonProps,
  ListSkeletonProps,
  ProductSkeletonProps,
  ProfileSkeletonProps,
  SkeletonAnimation,
  SkeletonCompositionProps,
  SkeletonGroupProps,
  SkeletonProps,
  SkeletonVariant,
  TableSkeletonProps
} from "./Skeleton.types.js";
