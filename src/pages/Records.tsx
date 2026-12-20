import { RecordShelf } from '../components/records/RecordShelf'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function Records() {
  useDocumentTitle('Records — FYN RADIO')

  return <RecordShelf />
}
