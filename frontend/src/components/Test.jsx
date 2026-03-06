import React, { useEffect, useState } from 'react';

function slowCalculation(num) {
  console.log("🔥 Heavy calculation running...");
  let result = 0;
  for (let i = 0; i < 50000000; i++) {
    result += num;
  }
  return result;
}

function Test() {
  const [counter, setCounter] = useState(0);
  const [counter2, setCounter2] = useState(0);

  const heavyValue = slowCalculation(counter);

  useEffect(() => {
    console.log("🟢 useEffect ran (counter2 changed)");
  }, [counter2]);

  return (
    <div>
      <p>Counter: {counter}</p>
      <p>Counter2: {counter2}</p>
      <p>Heavy Value: {heavyValue}</p>

      <button onClick={() => setCounter(c => c + 1)}>
        Increment Counter
      </button>

      <button onClick={() => setCounter2(c => c + 1)}>
        Increment Counter2
      </button>
    </div>
  );
}

export default Test;
  