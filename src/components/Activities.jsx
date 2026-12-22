import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, CheckCircle, ChevronDown } from 'lucide-react';
import { activities } from './studyIdeas';

export default function Activities({ scores }) {
  const [shown, setShown] = useState(null);
  const navigate = useNavigate();
  return <div className="choices">
    {activities.map(activity => {
      const {name, description, minutes, detail} = activity;
      const done = scores?.[name] != null;
      const expanded = shown === name;
      const Action = scores ? done ? CheckCircle : ArrowUpRight : ChevronDown;
      return <button className={name} key={name} aria-expanded={scores ? undefined : expanded}
        onClick={() => scores ? navigate(done && name !== 'Spatial' ? '/results' : '/' + name.toLowerCase()) : setShown(expanded ? null : name)}>
        <img className="subject-icon" src={`/${name.toLowerCase()}.webp`} width="100" height="100" alt="" />
        <Action className="action" size={21}/>
        <strong>{name}</strong>
        <span className="activity-copy">{description}</span>
        {(scores || expanded) && <small>{done ? 'Completed · ' + scores[name] + (name === 'Spatial' ? '% · Choose set' : '% · View progress') : detail + ' · ' + minutes + ' min'}</small>}
      </button>;
    })}
  </div>;
}
