import { useEffect, useState } from "react";

const useTextExtraction = (text) => {
  const extractTexts = (inputText) => {
    const titleMatch = inputText.match(/제목\s*:\s*([^내용]*)/);
    const contentMatch = inputText.match(/내용\s*:\s*(.*)/);

    return {
      topText: titleMatch ? titleMatch[1].trim() : "",
      bottomText: contentMatch ? contentMatch[1].trim() : "",
    };
  };

  const initial = extractTexts(text);
  const [editTopText, setEditTopText] = useState(initial.topText);
  const [editBotText, setEditBotText] = useState(initial.bottomText);

  useEffect(() => {
    const { topText, bottomText } = extractTexts(text);
    setEditTopText(topText);
    setEditBotText(bottomText);
  }, [text]);

  const handleTop = (e) => setEditTopText(e.target.innerText);
  const handleBot = (e) => setEditBotText(e.target.innerText);

  return { editTopText, editBotText, handleTop, handleBot };
};


export default useTextExtraction;
