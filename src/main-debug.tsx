import { createRoot } from "react-dom/client";
import "./index.css";

console.log("🚀 main-debug.tsx starting...");

const DebugApp = () => {
  console.log("🎯 DebugApp rendering");
  return (
    <div style={{ padding: "50px", textAlign: "center" }}>
      <h1>Debug Mode</h1>
      <p>If you see this, React is working!</p>
      <div id="debug-info" style={{ marginTop: "20px", padding: "20px", background: "#f0f0f0", textAlign: "left" }}>
        <h3>Debug Information:</h3>
        <ul>
          <li>React: ✅ Working</li>
          <li>DOM: ✅ Mounted</li>
          <li>Time: {new Date().toLocaleTimeString()}</li>
        </ul>
      </div>
    </div>
  );
};

try {
  console.log("🔧 Looking for root element...");
  const rootElement = document.getElementById("root");
  
  if (!rootElement) {
    console.error("❌ Root element not found!");
    document.body.innerHTML = "<h1>Error: Root element not found</h1>";
  } else {
    console.log("✅ Root element found, creating React root...");
    const root = createRoot(rootElement);
    
    console.log("🎨 Rendering DebugApp...");
    root.render(<DebugApp />);
    
    console.log("✅ DebugApp rendered successfully!");
  }
} catch (error) {
  console.error("❌ Fatal error during initialization:", error);
  document.body.innerHTML = `<h1>Fatal Error</h1><pre>${error}</pre>`;
}