import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | EduLogic` : 'EduLogic | Think Better. Study Smarter.'
  }, [title])
}
