import { Compass,WifiOff,Download } from 'lucide-react';
import { Link } from 'react-router-dom';
export function SharedLearningTools(){return <Link className="shared-explore-corner" to="/courses?access=Free"><Compass size={18}/><span>Explore more</span></Link>;}
export function SharedOfflineStatus({cached,available}:{cached:boolean;available:boolean}){
 return <p className="shared-offline-status" role="status">{cached?<><WifiOff size={15}/>{available?'Published or saved copy · no sign-in needed. Videos and external files need internet.':'Open this link once while online to save it for offline learning.'}</>:available?<><Download size={15}/>No sign-in needed · available offline on this browser after opening. Videos and external files need internet.</>:null}</p>;
}
