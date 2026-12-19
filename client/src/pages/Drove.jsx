import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Breadcrums from '../components/Layout/Breadcrums'
import Filegrid from '../components/files/Filegrid'
import Filepreview from '../components/files/filepreview.jsx'
import Rename from '../components/files/Rename.jsx'
import Movemodal from '../components/files/move'
import Sharemodal from '../components/files/share.jsx'
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx'
import { useApp } from '../context/AppContext'
import { useDrive } from '../hooks/useDrive.js'

const Drove = () => {
  const navigate = useNavigate()
  const { folderId } = useParams()
  const { setCurrentFolderId } = useApp()
  const { deleteitem: removedriveitem } = useDrive()

  const [preview, setpreview] = useState(null)
  const [shareitem, setshareitem] = useState(null)
  const [renameitem, setrenameitem] = useState(null)
  const [moveitem, setmoveitem] = useState(null)
  const [deleteitem, setdeleteitem] = useState(null)

  useEffect(() => {
    setCurrentFolderId(folderId || null)
  }, [folderId, setCurrentFolderId])

  const handeldelete = async () => {
    if (!deleteitem) return
    await removedriveitem(deleteitem)
    setdeleteitem(null)
  }

  return (
    <div className="space-y-4">
      <Breadcrums />

      <Filegrid
        onfolderclick={(folder) => navigate(`/drive/${folder._id}`)}
        onpreviewfile={setpreview}
        onsharefile={setshareitem}
        onmovefile={setmoveitem}
        ondeletefile={setdeleteitem}
        onrenamefile={setrenameitem}
      />

      {preview && <Filepreview file={preview} onclose={() => setpreview(null)} />}

      {shareitem && (
        <Sharemodal item={shareitem} isopen={!!shareitem} onclose={() => setshareitem(null)} />
      )}

      {renameitem && (
        <Rename item={renameitem} isopen={!!renameitem} onclose={() => setrenameitem(null)} />
      )}

      {moveitem && (
        <Movemodal item={moveitem} isopen={!!moveitem} onclose={() => setmoveitem(null)} />
      )}

      {deleteitem && (
        <ConfirmDialog
          isOpen={!!deleteitem}
          onClose={() => setdeleteitem(null)}
          onConfirm={handeldelete}
          title={`Move "${deleteitem.name}" to Trash`}
          message="You can restore the item from Trash"
          confirmText="Move to Trash"
        />
      )}
    </div>
  )
}

export default Drove