import { useEffect, useState } from 'react'
import { useDrive } from '../../hooks/useDrive'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const Rename = ({ item, isopen, onclose }) => {
  const [name, setname] = useState('')
  const [loading, setloading] = useState(false)
  const { renameItem } = useDrive()

  useEffect(() => {
    if (item) setname(item.name || '')
  }, [item])

  const handlesubmit = async (e) => {
    e.preventDefault()
    if (!item || !name.trim() || loading) return

    setloading(true)
    const ok = await renameItem(item, name.trim())
    setloading(false)

    if (ok) onclose()
  }

  return (
    <Modal
      isOpen={isopen}
      onClose={onclose}
      title={`Rename ${item?.item_type === 'folder' ? 'folder' : 'file'}`}
    >
      <form className="space-y-4" onSubmit={handlesubmit}>
        <Input
          label="Name"
          value={name}
          onChange={(e) => setname(e.target.value)}
          autoFocus
          required
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onclose} type="button">
            Cancel
          </Button>

          <Button
            variant="primary"
            isLoading={loading}
            disabled={!name.trim() || loading}
            type="submit"
          >
            Rename
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default Rename