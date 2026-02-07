import { useRef, useState } from "react";
import { useDrag, useDrop } from "react-dnd";
import { type TreeNode as NodeType } from "../../types";

const ITEM_TYPE = "NODE";

interface Props {
  node: NodeType;
  treeData: NodeType[];
  setTreeData: React.Dispatch<React.SetStateAction<NodeType[]>>;
}

export const TreeNode = ({ node, treeData, setTreeData }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(node.name);

  /* ---------- Drag ---------- */
  const [, drag] = useDrag(() => ({
    type: ITEM_TYPE,
    item: { id: node.id },
  }));

  /* ---------- Drop ---------- */
  const [, drop] = useDrop(() => ({
    accept: ITEM_TYPE,
    drop: (item: { id: string }) => {
      if (item.id !== node.id) {
        moveNode(treeData, item.id, node.id);
        setTreeData([...treeData]);
      }
    },
  }));

  drag(drop(ref));

  /* ---------- Expand / Lazy Load ---------- */
  const toggleExpand = () => {
    if (!node.children) lazyLoad();
    node.isExpanded = !node.isExpanded;
    setTreeData([...treeData]);
  };

  const lazyLoad = () => {
    node.isLoading = true;
    setTreeData([...treeData]);

    setTimeout(() => {
      node.children = [{ id: crypto.randomUUID(), name: "New Node" }];
      node.isLoading = false;
      node.isExpanded = true;
      setTreeData([...treeData]);
    }, 700);
  };

  /* ---------- Add ---------- */
  const addChild = () => {
    node.children = node.children || [];
    node.children.push({
      id: crypto.randomUUID(),
      name: "New Node",
    });
    node.isExpanded = true;
    setTreeData([...treeData]);
  };

  /* ---------- Delete ---------- */
  const deleteNode = () => {
    if (!confirm("Delete this node and its children?")) return;
    removeNode(treeData, node.id);
    setTreeData([...treeData]);
  };

  /* ---------- Edit ---------- */
  const saveEdit = () => {
    node.name = text;
    setIsEditing(false);
    setTreeData([...treeData]);
  };

  return (
    <div ref={ref} className="tree-node">
      <div className="node-row tree-card">
        <div
          className={`node-icon ${node.id === "1" ? "root" : ""}`}
          onClick={toggleExpand}
        >
          {node.name.charAt(0).toUpperCase()}
        </div>

        {isEditing ? (
          <input
            className="edit-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={saveEdit}
            autoFocus
          />
        ) : (
          <span className="node-label" onDoubleClick={() => setIsEditing(true)}>
            {node.name}
          </span>
        )}

        <div className="actions">
          <button onClick={addChild}>+</button>
          <button
            className="delete-btn"
            onClick={deleteNode}
            title="Delete node"
            aria-label="Delete node"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        </div>
      </div>

      {node.isLoading && <div className="loading">Loading…</div>}

      {node.isExpanded && (
        <div className="children">
          {node.children?.map((child: any) => (
            <TreeNode
              key={child.id}
              node={child}
              treeData={treeData}
              setTreeData={setTreeData}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------- Helpers ---------- */

function removeNode(nodes: NodeType[], id: string): NodeType[] {
  return nodes.filter((n) => {
    if (n.id === id) return false;
    if (n.children) n.children = removeNode(n.children, id);
    return true;
  });
}

function moveNode(nodes: NodeType[], sourceId: string, targetId: string) {
  let dragged: NodeType | null = null;

  const remove = (list: NodeType[]): NodeType[] =>
    list.filter((n) => {
      if (n.id === sourceId) {
        dragged = n;
        return false;
      }
      if (n.children) n.children = remove(n.children);
      return true;
    });

  const insert = (list: NodeType[]) => {
    for (const n of list) {
      if (n.id === targetId) {
        n.children = n.children || [];
        dragged && n.children.push(dragged);
        return;
      }
      n.children && insert(n.children);
    }
  };

  remove(nodes);
  dragged && insert(nodes);
}
