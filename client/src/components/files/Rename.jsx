import React, { useEffect, useState } from 'react'
import { useDrive } from '../../hooks/useDrive'
import {Model} from '../ui/Modal'
import {Button} from '../ui/Button'

const Rename = ({item,isopen,onclose}) => {
    const [name,setname]=useState("")
    const [loading,setloading] =useState(false)
    const [renameItem]=useDrive

    useEffect(()=>{
if(item) setname(item.name ||"")
    },[item])

    const handlesubmit=async(e)=>{
        e.preventDefault();
        if(!name.trim || item) return;

        setloading(true);
        await renameItem(item,name.trim)
        setloading(false)
       onclose()
    }

  return (
    
    <Model isOpen={isopen} onClose={onclose} title={`Rename${item?.item_type==="folder"?"folder":"File"}`}>
<form className='space-y-4' onSubmit={handlesubmit}>
<input label="Name" value={name} onChange={(e)=>setname(e.target.value)}
autoFocus required/>

<div className='flex items-center justify-end gap-3 pt-2'>
<Button variant='ghost' onClick={onclose} type='button'>
Cancel
</Button>

<Button variant='primary' isLoading={loading} disabled={!name.trim()} type='submit'>
Rename
</Button>
</div>
</form>
    </Model>
  )
}

export default Rename