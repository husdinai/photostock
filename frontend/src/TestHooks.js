// TestHooks.js
import React, { useState } from 'react';

export const TestHooks = () => {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <h1>Test: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Click</button>
    </div>
  );
};