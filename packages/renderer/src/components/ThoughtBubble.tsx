type ThoughtBubbleProps = {
  text: string
  isVisible: boolean
}

export default function ThoughtBubble({ text, isVisible }: ThoughtBubbleProps) {
  return (
    <div className={`thought-bubble ${isVisible ? 'is-visible' : ''}`}>
      <span>{text}</span>
    </div>
  )
}
