import React, { useCallback, useEffect, useState } from 'react'
import { Modal } from '../ui/Modal'
import { CheckIcon, Loader2Icon, XIcon } from 'lucide-react'
import {Button} from '../ui/Button'
import toast from 'react-hot-toast'

const share = ({item,isopen,onclose}) => {
    const [copied,setcopied] =useState(false)
    const [genratelink,setgenratelink]=useState("")
    const [sharelink,setsharelink]=useState(null)
    const [isloading,setisloading]=useState(false)

    const getcreatedlink = useCallback(async (params)=>{
        if(!item) return ;

        setisloading(true)
        try {
            const {data} = await api.post("/api/shares",{
                resource_type:item.item_type === "folder"? "folder":"file",
                resource_id :item.id,
                Permission :"download"
            })
            const link =data.share_link;
            if(link?.token){
                const fullurl=`${window.location.origin}/s/${link.token}`;
                setgenratelink(fullurl)
                setsharelink(link.Id)
            }

        } catch (err) {
            toast.error(err.response?.data?.error||"error genrating share link");
        }finally{
            setisloading(false)
        }
        

    },[item])

    useEffect(()=>{
if(isopen&&item){
    setcopied(false)
    setgenratelink("")
    setsharelink(null)
    getcreatedlink()
}
    },[isopen,item,getcreatedlink])

    const copyToclipboard=()=>{
if(!genratelink) return;
navigator.clipboard.writeText(genratelink)
setcopied(true)
toast.success("link copied to clipboard")
setTimeout(() => 
    setcopied(false)
, 2000);
    }

    const handledeletelink =async ()=>{
if(!sharelink) return ;
try {
    await api.delete(`/api/delete/${sharelink}`)
    toast.success("share link deleted")
    setgenratelink("")
    setsharelink(null)
    onclose();
} catch (err) {
     toast.error(err.response?.data?.error||"error deleting share link")
}
    }

  return (
   <Modal isOpen={isopen} onClose={onclose} title={`share" ${item?.name}"`}>
    <div className='space-y-4'>
        <div className='flex items-center gap-3 p-3 rounded-xl bg-orange-50/60'>
        <div className=''>
            <p className='test-xs font-medium text-slate-800'>Anyone from this link</p>
            <p className='text-[11px] text-slate-500'>can view and download this{item?.item_type ==="folder"?"folder":"file"} </p>
        </div>
</div>

{isloading ?(
    <div className='py-6 flex flex-col items-center justify-center gap-2 text-slate-500'>
        <Loader2Icon className='size-5 animate-spin text-orange-600'/>
        <span className='text-xs font-medium'>Genrateing the link...</span>
        </div>
):genratelink ?(
    <div className='space-y-4'>
        <div className='space-y-2'>
            <label className='block text-xs font-medium text-slate-700'>
                Shareable Link
            </label>
            <div className='flex items-center gap-2'>
                <Input value={genratelink} readOnly className="bg-slate-50 text-xs
                text-slate-700 select-all"/>
                <Button variant='primary' className='shrink-0' onClick={copyToclipboard}>
{copied ?(
    <>
    <CheckIcon className='size-4'/>
    <span>Copied</span>   
    </>
    ):(
<>
<CheckIcon className='size-4'/>
    <span>Copiy Link</span>

</>
    )}
                </Button>
            </div>
            </div>

            <div className='pt-6 border-t border-slate-100 text-slate-500 flex items-center
            justify-end gap-2'>
<span>want to Revoke access ?</span>
<XIcon onClick={handledeletelink} className='size-4 hovr:text-red-600
cursor-pointer'/>

                </div>

     </div>
): (
  <div className='py-4 text-center'>

    <Button variant='primary' onClick={getcreatedlink} isLoading={isloading}>
Genrate Share Link
    </Button>
    </div>
    
)}

    </div>
   </Modal>
  )
}

export default share