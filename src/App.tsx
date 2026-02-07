import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Tree } from "./components/TreeView/TreeView";
function App() {
  return (
    <DndProvider backend={HTML5Backend}>
      <h2 style={{ padding: "10px" }}>Tree View</h2>
      <Tree />
    </DndProvider>
  );
}

export default App;
