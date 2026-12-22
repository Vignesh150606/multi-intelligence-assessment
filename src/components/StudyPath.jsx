const steps = ['Read', 'Test A', 'Study', 'Test B', 'Compare'];

export default function StudyPath({ at }) {
  return <ol className="path" aria-label="Your steps for this topic">
    {steps.map((step, i) => <li key={step} className={i < at ? 'done' : undefined} aria-current={i === at ? 'step' : undefined}>{step}</li>)}
  </ol>;
}
