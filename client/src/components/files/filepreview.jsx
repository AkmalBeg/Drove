import React, { useEffect, useState } from 'react'
import api from '../../config/api.js'
import { DownloadIcon, FileTextIcon, Loader2Icon, XIcon } from 'lucide-react';
import { formatBytes } from '../../assets/assets.jsx';

const filepreview = ({file,onclose}) => {
  const [previewurl,setpreviewurl]=useState(null);
  const [isloading,setisloading]=useState(false)
  const [error, seterror] = useState(null)

  useEffect(()=>{
    if(!file) return;
    
    let isMounted=true;
    setisloading(true);
    seterror(null);


api.get(`/api/files/${file.id}/preview`)
.then((data)=>{
  if(isMounted) setpreviewurl(data.url)
})
 .catch(()=>{
  if(isMounted) seterror('failed to load file')
 })
.finally(()=>{
  if(isMounted) setisloading(false)
})
return ()=>{
  isMounted=false;
}
  },[file])

  if(!file) return null;

  const mime = file.mime_type ||"";
  return (
    <div onClick={onclose} className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate 900/40
    backdrop-blur-xs animate-fade-in'>

      {/*model box*/}
      <div onClick={(e)=> e.stopPropagation} className='w-full max-w-4xl bg-white border border-slate-200 rounded-2xl
      flex flex-col max-h-[92vh] overflow-hidden animate-slate-up'>

        <div className='flex items-center justify-between px-6 py-4 border-b border-slate-200'>
          <div className='flex items-center gap-3 min-w-0 pr-4'>
            <FileTextIcon className='size-5 text-orange-600 shrink-0'/>
          </div>
          <h3 className='text-base font-medium size-slate-900 truncate'>
            {file.name}
          </h3>
<p className='text-xs text-slate-500'>
{formatBytes(file.size)}
</p>
        </div>
      </div>
<div flex items-center gap-2 shrink-0>

  {previewurl&&(
<a href={previewurl}
download={file.name}
target='_blank'
rel='noreferrer'
className='inline-flex item-center gap-1.5 px-3-5 py-1.5 bg-orange-600
hover:bg-orange-700 text-white text-xs font-medium rounded-md transition'>
  <DownloadIcon className='w-3.5 h-3.5'/>
  <span>Download</span>
</a>
  )}
  <button onClick={onclose} className='p-1.5 rounded-lg text-slate-400
  hover:text-slate-700 hover:bg-slate-100 transition'>
<XIcon className='size-5'/>
  </button>
  </div>
  
        
<div className='flex-1 p-6 overflow-auto flex items-center justify-center bg-slate-50
min-h-80'>
{isloading ? (
<div className='flex flex-col items-center justify-center bg-slate-50'>
<Loader2Icon className='size-8 animate-spin text-orange-600'/>
<p className='text-sm font-medium'>Loading Preview...</p>
  </div>
):error ? (
<div className='text-center text-red-600 p-4'>
<p>{error}</p>
</div>
):mime.Startswith("image/")?(
<img src={previewurl} alt={file.name} className='max-h-[70vh] max-w-full
object-contain rounded-xl border border-slate-200' />
):mime.Startswith("vedio/")?(
  <video src={previewurl} controls className='max-h-[70vh] max-w-full
 rounded-xl border border-slate-200' />
):mime.Startswith("audio/")?(
<div className='p-8 bg-white boredr border-slate-200 rounded-2xl flex flex-col
items-center gap-4'>
<p className='text-sm text-slate-800 font-semibold'>{file.name}</p>
<audio src={previewurl} className='w-72 md:w-96'/>
 </div>

):mime==="appication/pdf" ?(
  <iframe src={previewurl} title={file.name} className='w-full h-[70vh] rounded-xl
  border border-slate-200'/>
)
:(
  <div className='text-center p-10 bg-white border border-slate-200 rounded-2xl
  max-w-sm'>
<FileTextIcon className='size-12 text-slate-400 mx-auto mb-3'/>
<p className='text-sm text-slate-700 mb-1'>No direct preview avilable</p>
  </div>
)}
</div>
    </div>
   

    
  )
}

export default filepreview