import { useEffect, useRef } from 'react';

let globalRenderCount = 0;

export function DebugInfo({ componentName }: { componentName: string }) {
  const renderCount = useRef(0);
  
  useEffect(() => {
    renderCount.current += 1;
    globalRenderCount += 1;
    
    console.log(`🔄 [${componentName}] Rendered - Local: ${renderCount.current}, Global: ${globalRenderCount}`);
    
    if (globalRenderCount > 100) {
      console.error(`❌ INFINITE RENDER LOOP DETECTED in ${componentName}!`);
      throw new Error(`Infinite render loop detected in ${componentName}`);
    }
  });
  
  return null;
}