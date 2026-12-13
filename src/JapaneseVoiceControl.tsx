import {Volume2} from 'lucide-react';
import {japaneseVoiceKey} from './japanese-voice';
import type {useJapaneseVoice} from './japanese-voice';
import './japanese-voice.css';

export function JapaneseVoiceControl({settings,onPreview}:{settings:ReturnType<typeof useJapaneseVoice>;onPreview:()=>void}){
 if(!settings.admin)return null;
 return <div className="japanese-voice-admin" role="group" aria-label="Admin Japanese voice settings">
  <label>Japanese voice · Admin only<select aria-label="Admin Japanese voice" value={settings.choice} onChange={event=>settings.choose(event.target.value)}>
   <option value="">Device default Japanese voice</option>
   {settings.voices.map(voice=><option key={japaneseVoiceKey(voice)} value={japaneseVoiceKey(voice)}>{voice.name} · {voice.lang}{voice.localService?' · On device':' · Online'}</option>)}
  </select></label>
  <button className="button small" type="button" onClick={onPreview}><Volume2 size={15}/>Preview voice</button>
  <small>{settings.voices.length?settings.voices.length+' Japanese voices available.':'No named Japanese voices are available yet. The device default will be used.'} Male/female choices depend on the voices your browser provides. This choice is saved only for admins on this device; students use the default voice.</small>
 </div>;
}
