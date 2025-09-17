// lib/notes/auto-save.ts
// 노트 수정 시 자동 저장 기능을 제공하는 유틸리티
// 3초 간격으로 로컬 스토리지에 임시 저장하고 복원하는 기능
// 관련 파일: components/notes/note-edit-form.tsx, lib/notes/actions.ts

export interface AutoSaveData {
  title: string
  content: string
  lastSaved: number
}

export interface AutoSaveState {
  isSaving: boolean
  isOnline: boolean
  lastSaved: number | null
  hasUnsavedChanges: boolean
}

const AUTO_SAVE_INTERVAL = 3000 // 3초
const STORAGE_KEY_PREFIX = 'note_edit_'

export class AutoSaveManager {
  private noteId: string
  private saveCallback: (data: AutoSaveData) => Promise<boolean>
  private onStateChange: (state: AutoSaveState) => void
  private saveTimer: NodeJS.Timeout | null = null
  private currentData: AutoSaveData | null = null
  private state: AutoSaveState = {
    isSaving: false,
    isOnline: navigator.onLine,
    lastSaved: null,
    hasUnsavedChanges: false
  }

  constructor(
    noteId: string,
    saveCallback: (data: AutoSaveData) => Promise<boolean>,
    onStateChange: (state: AutoSaveState) => void
  ) {
    this.noteId = noteId
    this.saveCallback = saveCallback
    this.onStateChange = onStateChange
    
    // 네트워크 상태 감지
    window.addEventListener('online', this.handleOnline.bind(this))
    window.addEventListener('offline', this.handleOffline.bind(this))
    
    // 페이지 언로드 시 저장
    window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this))
  }

  private handleOnline() {
    this.state.isOnline = true
    this.notifyStateChange()
    
    // 오프라인 중에 변경사항이 있었다면 즉시 저장
    if (this.state.hasUnsavedChanges && this.currentData) {
      this.saveImmediately()
    }
  }

  private handleOffline() {
    this.state.isOnline = false
    this.notifyStateChange()
  }

  private handleBeforeUnload(event: BeforeUnloadEvent) {
    if (this.state.hasUnsavedChanges) {
      event.preventDefault()
      event.returnValue = '저장되지 않은 변경사항이 있습니다. 정말 나가시겠습니까?'
    }
  }

  private notifyStateChange() {
    this.onStateChange({ ...this.state })
  }

  // 데이터 업데이트 및 자동 저장 시작
  updateData(title: string, content: string) {
    // 데이터가 실제로 변경되었는지 확인
    if (this.currentData && 
        this.currentData.title === title && 
        this.currentData.content === content) {
      return
    }

    this.currentData = {
      title,
      content,
      lastSaved: Date.now()
    }
    
    this.state.hasUnsavedChanges = true
    this.notifyStateChange()
    
    // 기존 타이머 클리어
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
    }
    
    // 3초 후 자동 저장
    this.saveTimer = setTimeout(() => {
      this.saveImmediately()
    }, AUTO_SAVE_INTERVAL)
  }

  // 즉시 저장
  async saveImmediately(): Promise<boolean> {
    if (!this.currentData || this.state.isSaving) {
      return false
    }

    this.state.isSaving = true
    this.notifyStateChange()

    try {
      // 로컬 스토리지에 임시 저장
      this.saveToLocalStorage()
      
      // 서버에 저장 (온라인인 경우)
      if (this.state.isOnline) {
        const success = await this.saveCallback(this.currentData)
        if (success) {
          this.state.lastSaved = Date.now()
          this.state.hasUnsavedChanges = false
        }
      }
      
      return true
    } catch (error) {
      console.error('자동 저장 실패:', error)
      return false
    } finally {
      this.state.isSaving = false
      this.notifyStateChange()
    }
  }

  // 로컬 스토리지에 저장
  private saveToLocalStorage() {
    if (!this.currentData) return
    
    try {
      localStorage.setItem(
        `${STORAGE_KEY_PREFIX}${this.noteId}`,
        JSON.stringify(this.currentData)
      )
    } catch (error) {
      console.error('로컬 스토리지 저장 실패:', error)
    }
  }

  // 로컬 스토리지에서 복원
  restoreFromLocalStorage(): AutoSaveData | null {
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${this.noteId}`)
      if (stored) {
        const data = JSON.parse(stored) as AutoSaveData
        this.currentData = data
        this.state.lastSaved = data.lastSaved
        this.state.hasUnsavedChanges = true
        this.notifyStateChange()
        return data
      }
    } catch (error) {
      console.error('로컬 스토리지 복원 실패:', error)
    }
    return null
  }

  // 로컬 스토리지 정리
  clearLocalStorage() {
    try {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}${this.noteId}`)
    } catch (error) {
      console.error('로컬 스토리지 정리 실패:', error)
    }
  }

  // 정리
  destroy() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
    }
    
    window.removeEventListener('online', this.handleOnline.bind(this))
    window.removeEventListener('offline', this.handleOffline.bind(this))
    window.removeEventListener('beforeunload', this.handleBeforeUnload.bind(this))
  }
}

// 유틸리티 함수들
export function getStorageKey(noteId: string): string {
  return `${STORAGE_KEY_PREFIX}${noteId}`
}

export function hasStoredData(noteId: string): boolean {
  try {
    return localStorage.getItem(getStorageKey(noteId)) !== null
  } catch {
    return false
  }
}

export function clearStoredData(noteId: string): void {
  try {
    localStorage.removeItem(getStorageKey(noteId))
  } catch (error) {
    console.error('저장된 데이터 정리 실패:', error)
  }
}
