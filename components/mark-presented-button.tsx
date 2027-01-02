"use client"

import { useRef, useState, useTransition } from "react"
import { unstable_rethrow } from "next/navigation"
import { IoLockClosedOutline } from "react-icons/io5"
import { markDeckPresentedAction } from "@/lib/actions"

/** Locks the deck after a confirmation, since there's no way to unlock it. */
export function MarkPresentedButton({ deckId }: { deckId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isPending, startTransition] = useTransition()
  const [failed, setFailed] = useState(false)

  function confirm() {
    setFailed(false)
    startTransition(async () => {
      try {
        await markDeckPresentedAction(deckId)
      } catch (error) {
        unstable_rethrow(error)
        setFailed(true)
      }
    })
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => {
          setFailed(false)
          dialogRef.current?.showModal()
        }}
      >
        <IoLockClosedOutline />
        Mark as presented
      </button>
      <dialog
        ref={dialogRef}
        className="modal"
        aria-labelledby="mark-presented-title"
      >
        <div className="modal-box text-left">
          <h3 id="mark-presented-title" className="text-lg font-bold">
            Mark this deck as presented?
          </h3>
          <p className="py-4">
            This saves the deck exactly as it is now. You can still show it, but
            you can’t change or unlock it. Next week’s suggestions will start
            from here.
          </p>
          {failed && (
            <p role="alert" className="text-sm text-error">
              Couldn’t lock the deck. Try again.
            </p>
          )}
          <div className="modal-action">
            <form method="dialog">
              <button className="btn btn-ghost" disabled={isPending}>
                Cancel
              </button>
            </form>
            <button
              type="button"
              className="btn btn-primary"
              disabled={isPending}
              onClick={confirm}
            >
              {isPending && (
                <span className="loading loading-spinner loading-xs" />
              )}
              Mark as presented
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </>
  )
}
