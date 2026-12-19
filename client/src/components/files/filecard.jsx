
import { formatBytes, getFileIcon } from '../../assets/assets'
import { ItemDropdown } from '../ui/ItemDropdown'
import { format, isValid } from 'date-fns'

const formatDate = (value) => {
  if (!value) return 'Unknown date'

  const date = new Date(value)

  return isValid(date) ? format(date, 'MMM d, yyyy') : 'Unknown date'
}

const Filecard = ({ file, onPreview, onShare, onRename, onMove, onDelete }) => {
  if (!file) return null

  const fileSize = Number(file.size ?? file.fileSize ?? 0)
  const fileDate = file.createdAt ?? file.created_at ?? file.uploadedAt
  const mimeType = file.mimeType ?? file.mime_type ?? file.mine_type

  return (
    <div
      onClick={() => onPreview?.(file)}
      className="group relative bg-white border border-slate-200 hover:border-orange-200 rounded-2xl p-4 transition-all duration-200 cursor-pointer flex items-center justify-between"
    >
      <div className="flex items-center gap-3 min-w-0 pr-2">
        <div className="p-2.5 rounded-xl bg-slate-50 text-slate-600 shrink-0 border border-slate-100">
          {getFileIcon(mimeType, 'size-6')}
        </div>

        <div className="min-w-0">
          <h4
            className="text-sm font-medium text-slate-800 truncate group-hover:text-orange-600 transition-colors"
            title={file.name}
          >
            {file.name}
          </h4>

          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
            {formatBytes(fileSize)} · {formatDate(fileDate)}
          </p>
        </div>
      </div>

      <div onClick={(e) => e.stopPropagation()} className="shrink-0">
        <ItemDropdown
          item={file}
          onPreview={onPreview}
          onShare={onShare}
          onRename={onRename}
          onMove={onMove}
          onDelete={onDelete}
        />
      </div>
    </div>
  )
}

export default Filecard
