import React from 'react'
import {formatBytes, getFileIcon} from '../../assets/assets'
import { ItemDropdown } from '../ui/ItemDropdown'
import {format} from "date-fns"

const filecard = ({file,onpreview,onshare,onmove,ondelete,onrename}) => {
  return (
    <div className='group relative bg-white border border-slate-200 hover:border-orange-200
    rounded-2xl p-4 transition-all duration-200 cursor-pointer flex items-center
    justify-between'>

      <div className='flex item-start justify-between gap-2 mb-3'>
        <div className='p-2.5 rounded-xl bg-slate-50 border border-slate-100'>
          {getFileIcon(file.mine_type,"size-6")}
        </div>
        <ItemDropdown item={file} onPreview={onpreview} onShare={onshare}
        onMove={onmove} onRename={onrename} onDelete={ondelete}/>
      </div>
<div>
  <h4 className='text-sm font-medium text-slate-400 truncate
  group-hover:text-orange-700 transition-colors' title={file.name}>
    {file.name}
  </h4>
  <div className='flex items-center justify-between text-[11px]
  text-slate-500 mt-1'>
<span>
  {formatBytes(file.size)}
</span>
<span>
  {format(new Date(file.created_at),"MMM,d,YYYY")}
</span>
  </div>
</div>
    </div>
  )
}

export default filecard