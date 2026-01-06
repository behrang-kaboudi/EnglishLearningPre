import { useState } from "react";

export default function Test({ who = "hi" }) {
  const [result1, setResult1] = useState("");
  const [result2, setResult2] = useState("");

  function handleSocket() {
    let testReq = () => {
      socket.emit(
        "words",
        {
          signal: "test",
          data: {
            id: "room1-user2",
          },
        },
        () => {}
      );
    };
    testReq();
  }

  function handleClick2() {
    setResult2("تابع دوم اجرا شد!");
  }

  return (
    <div>
      <div>{who}</div>
      <button onClick={handleSocket}>handleSocket</button>
      <button onClick={handleClick2}>handleClick2</button>
    </div>
  );
}
