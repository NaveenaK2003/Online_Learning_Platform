import Forum from '../../forum/Forum';
import { useParams } from 'react-router-dom';

export default function DiscussionTab() {
  const { id } = useParams();
  return <Forum courseId={id} />;
} 