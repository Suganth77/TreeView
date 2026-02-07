import { useState } from "react";
import { type TreeNode as NodeType } from "../../types";
import { TreeNode } from "./TreeNode";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
 
const initialData: NodeType[] = [
  {
    id: "1",
    name: "Root",
  },
];

export const Tree = () => {
  const [treeData, setTreeData] = useState<NodeType[]>(initialData);

  return (
    <DndProvider backend={HTML5Backend}>
      {treeData.map((node) => (
        <TreeNode
          key={node.id}
          node={node}
          treeData={treeData}
          setTreeData={setTreeData}
        />
      ))}
    </DndProvider>
  );
};
