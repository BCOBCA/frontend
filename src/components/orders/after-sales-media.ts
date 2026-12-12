import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { request } from '../../services/api';

export type ReturnEvidence = DocumentPicker.DocumentPickerAsset;
const types: Record<string,string> = { jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',mp4:'video/mp4',webm:'video/webm' };
export const isEvidenceVideo = (url:string) => /\/video\/upload\/|\.(mp4|webm)(\?|$)/i.test(url);
export async function pickReturnEvidence(): Promise<ReturnEvidence|null> {
  const picked = await DocumentPicker.getDocumentAsync({type:Object.values(types),multiple:false,copyToCacheDirectory:true,base64:false});
  if(picked.canceled)return null;
  const asset=picked.assets[0],mime=types[asset.name.split('.').pop()?.toLowerCase()??''];
  const size=asset.size??asset.file?.size??0;
  if(!mime||asset.mimeType&&asset.mimeType!=='application/octet-stream'&&asset.mimeType!==mime)throw new Error('Chọn ảnh JPEG/PNG/WebP hoặc video MP4/WebM.');
  if(size<=0||size>(mime.startsWith('video/')?25:5)*1024*1024)throw new Error('Ảnh tối đa 5 MB; video tối đa 25 MB.');
  return {...asset,mimeType:mime};
}
export async function uploadReturnEvidence(asset:ReturnEvidence):Promise<string>{
  const body=new FormData();
  if(Platform.OS==='web'){
    if(!asset.file)throw new Error('Không đọc được tệp. Vui lòng chọn lại.');
    body.append('file',asset.file.slice(0,asset.file.size,asset.mimeType),asset.name);
  }else body.append('file',{uri:asset.uri,name:asset.name,type:asset.mimeType} as unknown as Blob);
  return (await request<{url:string}>('POST','/after-sales/attachments',body,undefined,{timeoutMs:120000})).url;
}
