import { useEffect, useRef } from 'react';

interface HtmlCommentProps {
  text: string;
}

export function HtmlComment({ text }: HtmlCommentProps) {
  const anchorRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor || !anchor.parentNode) return;

    const commentNode = document.createComment(` ${text} `);
    anchor.parentNode.insertBefore(commentNode, anchor);

    return () => {
      if (commentNode.parentNode) {
        commentNode.parentNode.removeChild(commentNode);
      }
    };
  }, [text]);

  return <span ref={anchorRef} className="hidden" aria-hidden="true" />;
}
