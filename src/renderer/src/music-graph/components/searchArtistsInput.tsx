import { Artist } from '@common/types'
import { AutoComplete } from 'primereact/autocomplete'
import { useState } from 'react'

type SearchArtistsInputProps = {
  artistSearchFunction: (query: string) => Promise<Artist[]>
  onArtistSelect?: (artist: Artist | null) => void
}

export function SearchArtistsInput({
  artistSearchFunction,
  onArtistSelect
}: SearchArtistsInputProps): React.JSX.Element {
  const [artistOptions, setArtistOptions] = useState<Artist[]>([])
  const [searchValue, setSearchValue] = useState<string>('')

  const completeMethod = (e: { query: string }): void => {
    console.log('Searching for artists with query:', e.query)
    const query = e.query
    setSearchValue(query)

    if (query && query.length >= 2) {
      artistSearchFunction(query).then((results) => {
        console.log('Artist search results:', results)
        setArtistOptions(results)
      })
    } else {
      setArtistOptions([])
    }
  }

  const onSelect = (e: { value: string }): void => {
    const selectedArtist = artistOptions.find((artist) => artist.name === e.value) || null
    if (onArtistSelect) {
      onArtistSelect(selectedArtist)
    }
  }

  return (
    <AutoComplete
      value={searchValue}
      suggestions={artistOptions.map((artist) => artist.name)}
      completeMethod={completeMethod}
      onSelect={onSelect}
      onChange={(e) => setSearchValue(e.value)}
      field={undefined}
    />
  )
}
