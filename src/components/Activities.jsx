import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, CheckCircle, ChevronDown } from 'lucide-react';
import { activities } from './studyIdeas';

export default function Activities({ scores }) {
  const [shown, setShown] = useState(null);
  const navigate = useNavigate();
  return <div className="choices">
    {activities.map(activity => {
      const {name, Icon, description, minutes, detail} = activity;
      const done = scores?.[name] != null;
      const expanded = shown === name;
      const Action = scores ? done ? CheckCircle : ArrowUpRight : ChevronDown;
      return <button className={name} key={name} aria-expanded={scores ? undefined : expanded}
        onClick={() => scores ? navigate(done ? '/results' : '/' + name.toLowerCase()) : setShown(expanded ? null : name)}>
        <span className="subject-icon"><Icon size={27}/></span>
        <Action className="action" size={21}/>
        <strong>{name}</strong>
        <span>{description}</span>
        {(scores || expanded) && <small>{done ? 'Completed · ' + scores[name] + '% · View progress' : detail + ' · ' + minutes + ' min'}</small>}
      </button>;
    })}
  </div>;
}
