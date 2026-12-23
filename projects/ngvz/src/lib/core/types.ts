/** Space, in SVG user units, reserved around a chart's plotting area. */
export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** One category of a grouped or stacked bar chart, with a value per series. */
export interface BarDatum {
  name: string;
  /** Series name to value. The first datum defines the series and their order. */
  values: ReadonlyMap<string, number>;
}

/** A mark of the grouped and stacked bar charts. */
export interface Bar<T extends BarDatum = BarDatum> {
  /** Unique within the chart. */
  id: string;
  /** The category. */
  datum: T;
  /** Name of the series. */
  series: string;
  value: number;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** One position on the horizontal axis of a line or area chart, with a value per series. */
export interface SeriesDatum {
  x: number | Date;
  /** Series name to value. A series has a gap where its value is missing, null or not finite. */
  values: ReadonlyMap<string, number | null | undefined>;
}

export interface LeafNode {
  name: string;
  size: number;
}

export interface BranchNode {
  name: string;
  children: readonly TreeNode[];
}

/** Hierarchical data accepted by the treemap and sunburst charts. */
export type TreeNode = LeafNode | BranchNode;

export function isLeafNode(node: TreeNode): node is LeafNode {
  return 'size' in node;
}

export function isBranchNode(node: TreeNode): node is BranchNode {
  return 'children' in node;
}
