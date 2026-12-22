import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { createProtocolState, monitorAssessment } from '../utils/assessmentProtocol';

export default function useAssessmentProtocol({ active, onForceSubmit, durationSeconds = 1800, deadline = null, initialWarnings = 0 }) {
  const state = useRef({ ...createProtocolState(), count: initialWarnings });
  const monitor = useRef(null);
  const [warning, setWarning] = useState(null);
  const [warningCount, setWarningCount] = useState(initialWarnings);
  const [endReason, setEndReason] = useState(null);
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const submitLatest = useEffectEvent(() => onForceSubmit());

  useEffect(() => {
    if (!active || state.current.finished) return;
    if (deadline) state.current.deadline = deadline;
    monitor.current = monitorAssessment({ windowTarget: window, documentTarget: document,
      state: state.current, durationSeconds, onTick: setTimeLeft,
      onWarning: info => { setWarningCount(info.count); setWarning(info); },
      onFinish: reason => { setWarningCount(state.current.count); setEndReason(reason); submitLatest(); },
    });
    return () => monitor.current?.stop();
  }, [active, durationSeconds, deadline]);

  return { warning, endReason, timeLeft, warningCount,
    resume: () => { monitor.current?.resume(); setWarning(null); },
    retry: onForceSubmit,
  };
}
