import { useState } from 'react'
import { useDrive } from '../../hooks/useDrive'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const Foldermodel = ({ isOpen, onClose }) => {
  const [name, setname] = useState('')
  const [loading, setloading] = useState(false)
  const { createFolder } = useDrive()

  const handleClose = () => {
    setname('')
    onClose()
  }

  const handlesubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || loading) return

    setloading(true)
    const ok = await createFolder(name.trim())
    setloading(false)

    if (ok) handleClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New Folder">
      <form className="space-y-4" onSubmit={handlesubmit}>
        <Input
          label="Folder name"
          placeholder="Untitled Folder"
          value={name}
          onChange={(e) => setname(e.target.value)}
          autoFocus
          required
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={handleClose} type="button">
            Cancel
          </Button>

          <Button
            variant="primary"
            type="submit"
            disabled={!name.trim() || loading}
            isLoading={loading}
          >
            Create
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default Foldermodel