import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export interface TagView {
  path: string
  title: string
  affix?: boolean
  query?: Record<string, string>
}

interface TagsViewState {
  visitedViews: TagView[]
  addView: (view: TagView) => void
  delView: (path: string) => TagView[]
  delOtherViews: (path: string) => void
  delLeftViews: (path: string) => void
  delRightViews: (path: string) => void
  delAllViews: () => void
  updateView: (view: TagView) => void
}

export const useTagsViewStore = create<TagsViewState>()(
  devtools(
    (set, get) => ({
      visitedViews: [{ path: '/index', title: '首页', affix: true }],

      addView: (view) => {
        const views = get().visitedViews
        const existing = views.find((v) => v.path === view.path)
        if (existing) {
          if (view.title && view.title !== existing.title) {
            set({ visitedViews: views.map((v) => (v.path === view.path ? { ...v, title: view.title } : v)) })
          }
          return
        }
        set({ visitedViews: [...views, view] })
      },

      delView: (path) => {
        const views = get().visitedViews.filter((v) => v.path !== path || v.affix)
        set({ visitedViews: views })
        return views
      },

      delOtherViews: (path) => {
        const views = get().visitedViews.filter((v) => v.path === path || v.affix)
        set({ visitedViews: views })
      },

      delLeftViews: (path) => {
        const views = get().visitedViews
        const idx = views.findIndex((v) => v.path === path)
        if (idx === -1) return
        set({
          visitedViews: views.filter((v, i) => i >= idx || v.affix),
        })
      },

      delRightViews: (path) => {
        const views = get().visitedViews
        const idx = views.findIndex((v) => v.path === path)
        if (idx === -1) return
        set({
          visitedViews: views.filter((v, i) => i <= idx || v.affix),
        })
      },

      delAllViews: () => {
        set({ visitedViews: get().visitedViews.filter((v) => v.affix) })
      },

      updateView: (view) => {
        set({
          visitedViews: get().visitedViews.map((v) => (v.path === view.path ? { ...v, ...view } : v)),
        })
      },
    }),
    { name: 'tags-view-store' },
  ),
)
