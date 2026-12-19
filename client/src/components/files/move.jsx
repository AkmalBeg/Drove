import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { HardDriveIcon, LucideFolder } from 'lucide-react'
import api from '../../config/api.js'
import { useDrive } from '../../hooks/useDrive'
import { Modal } from '../ui/Modal.jsx'
import { Button } from '../ui/Button'

const Movemodal = ({ item, isopen, onclose }) => {
  const [avilablefolder, setavilablefolder] = useState([])
  const [selectingfolderid, setselectingfolderid] = useState(null)
  const [moving, setmoving] = useState(false)
  const { moveItem } = useDrive()

  useEffect(() => {
    if (!isopen) return

    let isMounted = true
    setselectingfolderid(null)

    api
      .get('/api/folders')
      .then(({ data }) => {
        if (!isMounted) return
        const filtered = data.folders.filter(
          (f) => item?.item_type !== 'folder' || f.id !== item.id
        )
        setavilablefolder(filtered)
      })
      .catch(() => {
        if (isMounted) toast.error('Failed to load folders')
      })

    return () => {
      isMounted = false
    }
  }, [item, isopen])

  const handlemove = async () => {
    if (!item || moving) return
    setmoving(true)
    const ok = await moveItem(item, selectingfolderid)
    setmoving(false)
    if (ok) onclose()
  }

  if (!item) return null

  const optionClass = (selected) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
      selected
        ? 'bg-orange-50 text-orange-700 border border-orange-200 font-semibold'
        : 'text-slate-700 hover:bg-slate-100'
    }`

  return (
    <Modal isOpen={isopen} onClose={onclose} title={`Move "${item.name}"`}>
      <div className="space-y-4">
        <p className="text-xs font-medium text-slate-500">Select destination folder:</p>

        <div className="bg-slate-50 border border-slate-200 rounded-xl max-h-60 overflow-y-auto p-3 space-y-1">
          <button
            type="button"
            onClick={() => setselectingfolderid(null)}
            className={optionClass(selectingfolderid === null)}
          >
            <HardDriveIcon className="size-4 text-orange-600" />
            <span>My Drive (Root)</span>
          </button>

          {avilablefolder.map((folder) => (
            <button
              key={folder._id}
              type="button"
              onClick={() => setselectingfolderid(folder.id)}
              className={optionClass(selectingfolderid === folder.id)}
            >
              <LucideFolder className="size-4 text-orange-600 fill-orange-500/20" />
              <span className="truncate">{folder.name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onclose} type="button">
            Cancel
          </Button>
          <Button variant="primary" isLoading={moving} type="button" onClick={handlemove}>
            Move here
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default Movemodal