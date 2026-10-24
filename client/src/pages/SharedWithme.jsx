import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Spinner } from '../components/ui/Spinner';
import { DownloadIcon, LockIcon, LucideFolder } from 'lucide-react';
import { formatBytes, getFileIcon } from '../assets/assets';

const SharedWithme = () => {
  const {token}=useParams();
  const [data,setdata]=useState(null)
  const [loading ,setloading]=useState(true)
  const[error,seterror]=useState(null)

  useEffect(()=>{
     setloading(true)
     api.get(`/api/shares/access/${token}`).then((res)=>{
      setdata(res.data)
     }).catch((err)=>{
      seterror(err.responce?.data?.error|| "unable to load shared item.")
     }).finally(()=>setloading(false))
  },[token])
  return (
    <div className='min-h-screen bg-slate-50 text-slate-500 flex flex-col'>
<header className='h-16 border-b border-slate-200 bg-white px-6 flex items-center
justify-between'>
 <Link to='/' className='flex items-center gap-3'>
 <img src="/logo.svg" alt=" logo" className='size-7' />
 <span className='text-2xl font-medium text-slate-900'>Drove</span>
 </Link>
 <Link to='/login' className='ext-xs font-semibold text-orange-600 hover:underline'>
 Sign In
 </Link>
</header>

<main>
{loading ?(
  <div className='text-center space-y-3'>
<Spinner size='lg' className='text-orange-600'/>
<p className='text-sm text-slate-500 font-medium'>Loading Shared Item</p>
  </div>
):error ?(
  <div className='max-w-md w-full p-8 bg-white border border-slate-200
  rounded-2xl text-center space-y-4'>
<div>
  <LockIcon className='size-6'/>
</div>
<h3>Link Unavilable</h3>
<p>{error}</p>
<div>
  <Link to='/' >
  <Button variant='secondary' size='sm '>
Go to Home
  </Button>
  </Link>
</div>
  </div>
):data?.resource_type==="file"?(
<div className='max-w-xl w-full p-8 bg-white border border-slate-200
rounded-3xl text-center space-y-6 animate-fade-in'>
  <div className='w-20 h-20 rounded-3xl bg-slate-100 border border-slate-200
  flex items-center justify-center mx-auto'>
    {getFileIcon(data.file.mine_type,"size-10")}
  </div>
  <div>
    <h2 className='text-xl font-medium text-slate-900 mb-1'>{data.file.name}</h2>
    <p className='text-xs text-slate-600'>
      Size:{ formatBytes(data.file.size)}* shared By {data.owner?.name||"user"}

    </p>
  </div>
{data.permission==="download"?(
<div className='p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs
text-slate-600 font-medium'>
This link grants <span className='text-orange-600
font-semibold'>download Only</span> permission.
</div> 

):null}

{data.url && (
  <a href={data.url} download={data.file.name} target='_blank' 
  rel='noreferrer' className='inline-flex items-center justify-center gap-2
  w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold
  text-sm rounded-lg transition'>
    <DownloadIcon className='size-4'/>
    <span>Download File</span>
  </a>
)}

</div>
):(
  <div className='max-w-2xl w-full p-8 bg-white border border-slate-200'>
    <div className='flex itms-center gap-3 '>
      <div className='p-2 rounded-xl bg-orange-50 text-orange-600 border
      border-orange-100'>
        <LucideFolder className='size-6 fill-orange-500/20'/>
      </div>
      <div>
        <h2>
          {data.folder.name}
        </h2>
        <p className='text-xs text-slate-500 '>
Shared folder by{data.owner?.name ||"User"}</p>
      </div>
    </div>
    <div className='space-y-2'>
      <h2 className='text-xs font-semibold text-slate-400 uppercase
      tracking-wider'>Contents</h2>
{!data.files || data.files.length===0 ? (
  <div className=' p-8 text-center bg-slate-50 border border-slate-200
  rounded-xl text-xs text-slate-500 font-medium'>
    This folder is Empity
  </div>
):(
  <div className='divide-y divide-slate-200 bg-slate-50/50 border
  border-slate-200rounded-xl overflow-hidden'>
{data.file.map((f)=>(
  <div key={f.id} className='p-3.5 flex items-center justify-betwwen
  hover:bg-slate-100/80 transition'>
   <div className='flex item-center gap-3min-w-0 pr-3'>
     {getFileIcon(f.mine_type,"size-5 shrink-0")}
     <div className='min-w-0'>
      <p className='text-sm font-medium text-slate-800 truncate'>
        {f.name}
      </p>
      <p className='text-xs text-slate-500'>
        {formatBytes(f.size)}
      </p>
     </div>
   </div>
{f.url&&(
  <a href={f.url} download={f.name} target='_blank' rel='noreferrer' className='
  inline-flex items-center justify-center gap-1.5
px-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold
  text-xs rounded-lg transition shrink-0'>
    <DownloadIcon className='size-3.5'/>
    <span>Download</span>
  </a>
)}
  </div>
))}
  </div>
)}
    </div>

  </div>
)}
</main>
    </div>
  )
}

export default SharedWithme