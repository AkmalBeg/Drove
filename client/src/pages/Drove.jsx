import React, { useEffect, useEffectEvent, useState } from 'react'
import Breadcrums from '../components/Layout/Breadcrums'
import Filegrid from '../components/files/Filegrid'
import filepreview from '../components/files/filepreview.jsx'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Rename from '../components/files/Rename.jsx'
import move from '../components/files/move'
import {ConfirmDialog} from '../components/ui/ConfirmDialog.jsx'
import { de } from 'date-fns/locale'

const Drove = () => {
  const navigate=useNavigate
  const {folderId}=useParams
  const {fetchDrovecontent,setCurrentFolder} =useApp()
  const {deleteItem:removedriveitem}=useDrive()

  const [preview,setpreview]=useState(null)
  const [shareitem,setshareitem]=useState(null)
  const [renameitem,setrenameitem]=useState(null)
  const [moveitem,setmoveitem]=useState(null)
  const [deleteitem,setdeleteitem]=useState(null)

  useEffect(()=>{
    const id=folderId||null;
    setCurrentFolder(id)
    fetchDrovecontent(id)
  
  },[folderId,fetchDrovecontent,setCurrentFolder])

const handeldelete=async()=>{
  if(!deleteitem) return;
  await removedriveitem(deleteitem)
  setdeleteitem(null)
}

  return (
    <div className='space-y-4'>
<Breadcrums/>

<Filegrid
onfolderclick={(folder)=>navigate(`/drive/${folder.id}`)}
onpreviewfile={setpreview}
onsharefile={setshareitem}
onmovefile={setmoveitem}
ondeletefile={setdeleteitem}
onrenamefile={setrenameitem}/>


{preview && < filepreview file={preview} onClose={()=>setpreview(null)}/>}
 {shareitem&&<share item={shareitem} isopen ={!shareitem} onClose={()=>setshareitem(null)}/>}
 {renameitem&&<Rename item={renameitem} isopen={!renameitem} onclose={()=>setrenameitem(null)}/>}
    {moveitem&&< move item={moveitem} isopen={!moveitem} onclose={()=>setmoveitem(null)}/>}
   {deleteitem&&<ConfirmDialog
   isOpen={!deleteitem}
   onClose={()=>setdeleteitem(null)}
   onConfirm={handeldelete}
   title={`Move "${deleteitem.name}" to Trash`}
   message='you can restore the item from trash'
   confirmText='move to Trash'/>}
   
   
    </div>
  )
}

export default Drove