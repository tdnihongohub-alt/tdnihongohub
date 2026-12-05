export type InlineImage={id:string;src:string;alt:string};
export const maxInlineImageChars=100*1024;
export const maxInlineDocumentChars=400*1024;
export const imageAccept='image/png,image/jpeg,image/webp';
export function validInlineSource(src:unknown):src is string{return typeof src==='string'&&src.length<=maxInlineImageChars&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(src);}
export function validateInlineImages(images:InlineImage[]|undefined){
 if(images===undefined)return;
 if(!Array.isArray(images)||images.length>24)throw Error('Use up to 24 images across this quiz or note set.');
 const ids=new Set<string>();let size=0;
 for(const image of images){if(!image||!image.id||ids.has(image.id)||!validInlineSource(image.src)||typeof image.alt!=='string'||image.alt.length>160)throw Error('An image is invalid. Remove it and paste the original PNG, JPG or WebP again.');ids.add(image.id);size+=image.src.length;}
 if(size>maxInlineDocumentChars)throw Error('This quiz or note set has too many images. Remove some images or split it into another quiz or note set.');
}
export function clipboardImageFiles(data:Pick<DataTransfer,'files'|'items'>|null):File[]{
 if(!data)return [];
 const files=Array.from(data.files||[]).filter(file=>file.type.startsWith('image/'));
 return files.length?files:Array.from(data.items||[]).filter(item=>item.kind==='file'&&item.type.startsWith('image/')).map(item=>item.getAsFile()).filter((file):file is File=>!!file);
}
export function validateImageFile(file:Pick<File,'size'|'type'>){if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose a PNG, JPG or WebP image.');if(!file.size||file.size>8*1024*1024)throw Error('Choose an image between 1 byte and 8 MB.');}
export async function prepareInlineImage(file:File,id:string):Promise<InlineImage>{
 validateImageFile(file);
 let source:CanvasImageSource,width:number,height:number,cleanup=()=>{};
 if(typeof createImageBitmap==='function'){const bitmap=await createImageBitmap(file);source=bitmap;width=bitmap.width;height=bitmap.height;cleanup=()=>bitmap.close();}
 else {const url=URL.createObjectURL(file);try{const image=await new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('This image could not be opened.'));image.src=url;});source=image;width=image.naturalWidth;height=image.naturalHeight;cleanup=()=>URL.revokeObjectURL(url);}catch(error){URL.revokeObjectURL(url);throw error;}}
 try{
  if(!width||!height||width*height>40_000_000)throw Error('The image is too large. Crop or resize it before pasting.');
  let scale=Math.min(1,1600/Math.max(width,height));const canvas=document.createElement('canvas');
  for(let attempt=0;attempt<7;attempt++){
   canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
   const context=canvas.getContext('2d');if(!context)throw Error('Image processing is unavailable in this browser.');
   context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(source,0,0,canvas.width,canvas.height);
   let src=canvas.toDataURL('image/webp',Math.max(.65,.92-attempt*.04));
   if(src.length>maxInlineImageChars&&src.startsWith('data:image/png'))src=canvas.toDataURL('image/jpeg',.85);
   if(validInlineSource(src))return {id,src,alt:file.name.replace(/\.[^.]+$/,'').slice(0,160)||'Lesson image'};
   scale*=.78;
  }
  throw Error('This image could not be made small enough. Crop it into smaller pictures.');
 }finally{cleanup();}
}
