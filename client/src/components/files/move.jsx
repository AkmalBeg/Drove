import React, { useEffect, useState } from 'react'
import { useDrive } from '../../hooks/useDrive'
import {Model} from '../ui/Modal'
import { HardDriveIcon, LucideFolder } from 'lucide-react'
import {Button} from '../ui/Button'



const move = ({item,isopen,onclose}) => {
    const [avilablefolder,setavilablefolder]=useState([])
    const [selectingfolderid,setselectingfolderid]=useState(null)
    const [moving,setmoving] =useState(false)
    const {moveItem} =useDrive()

    useEffect(()=>{
if(!isopen) return;

api.get('/api/folder').then(({data})=>{
    const filtered =data.folders.filter((f)=>item?.item_type !=="folder"||f.id!==item.id)
setavilablefolder(filtered)
})

    },[item,isopen])
        
        const handlemove=async()=>{
if(!item) return ;
setmoving(true)
await moveItem(item,selectingfolderid)
setmoving(false)
onclose()

        }

  return (
    <Model isOpen={isopen} onclose={onclose} title={`Move"${item.name}"`}>
<div className='space-y-4'>
    <p className='text-xs font-medium text-slate-500'>
Select destination folder :
    </p>
<div className='bg-slate-50 border border-slate-200 rounded-xl max-h-60
overflow-y-auto divide-y divide-slate-200 p-3'>
<button onClick={()=>setselectingfolderid(null)} type='button'
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
    font-medium transition ${setselectingfolderid===null ? "bg-orange-50 text-orange-700 border border-orange-200 font-semibold":
        "text-slate-700 hover:bg-slate-100"
    }`}>
        <HardDriveIcon className='size-4 text-orange-600'/>
        <span>My Drive (Root)</span>

</button>

{avilablefolder.map((folder)=>{
    <button onClick={()=>setselectingfolderid(folder.id)} type='button'
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
    font-medium transition ${setselectingfolderid===folder.id ? "bg-orange-50 text-orange-700 border border-orange-200 font-semibold":
        "text-slate-700 hover:bg-slate-100"
    }`}>
        <LucideFolder className='size-4 text-orange-600 fill-orange-500/20'/>
        <span className='truncate'>{folder.name}</span>

</button>
})}
</div>

<div className='flex items-center justify-end gap-3 pt-2'>
<Button variant='ghost' onClick={onclose} type='button'>
Cancel
</Button>

<Button variant='primary' isLoading={moving}  type='submit' onClick={handlemove}>
Move here
</Button>
</div>


</div>
    </Model>

  )
}

export default move