export default function AssessmentRules({ saved = false }) {
  return <ul className="rules">
    <li>Stay on this page. The third time you leave it, your answers are submitted.</li>
    <li>Copy, paste, right-click and dragging are turned off.</li>
    <li>Work on your own, without notes or other help.</li>
    <li>The timer keeps running if you leave the page.{saved && ' Your answers are saved in this tab as you work.'}</li>
  </ul>;
}
