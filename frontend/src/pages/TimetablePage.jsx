import { useState } from 'react'
import SolverPage from '../components/SolverPage'

function conflicts(a, b) {
  return a.id !== b.id && a.timeSlot.dayOfWeek === b.timeSlot.dayOfWeek
    && a.timeSlot.startTime < b.timeSlot.endTime && b.timeSlot.startTime < a.timeSlot.endTime
    && (a.room.roomName === b.room.roomName || a.teacher === b.teacher || a.studentGroup === b.studentGroup)
}

function Schedule({ solution }) {
  const [filters, setFilters] = useState({})
  const { lessonList, roomList, timeSlotList } = solution
  const options = {
    day: ['Full week', ...new Set(timeSlotList.map(t => t.dayOfWeek))],
    room: ['All rooms', ...roomList.map(r => r.roomName)],
    teacher: ['All teachers', ...new Set(lessonList.map(l => l.teacher))],
    studentGroup: ['All groups', ...new Set(lessonList.map(l => l.studentGroup))],
  }
  const matches = (key, value) => !filters[key] || filters[key] === value
  const rooms = roomList.filter(r => matches('room', r.roomName))
  const slots = timeSlotList.filter(t => matches('day', t.dayOfWeek))
  const subjects = [...new Set(lessonList.map(l => l.subject))]
  const assigned = lessonList.filter(l => l.timeSlot && l.room)
  const unassigned = lessonList.filter(l => !l.timeSlot || !l.room)
  const visible = assigned.filter(l => matches('teacher', l.teacher) && matches('studentGroup', l.studentGroup)
    && matches('room', l.room.roomName) && matches('day', l.timeSlot.dayOfWeek))

  return <>
    <div className="filters">
      {Object.entries(options).map(([key, [title, ...values]]) =>
        <select key={key} aria-label={title} value={filters[key] || ''}
          onChange={e => setFilters({ ...filters, [key]: e.target.value })}>
          <option value="">{title}</option>
          {values.map(v => <option value={v} key={v}>{v}</option>)}
        </select>)}
      <button onClick={() => setFilters({})}>Reset</button>
    </div>
    {!visible.length ? <p>No lessons match these filters.</p> :
      <table className="timetable">
        <thead><tr><th>Time</th>{rooms.map(r => <th key={r.roomName}>{r.roomName}</th>)}</tr></thead>
        <tbody>{slots.map(slot => <tr key={slot.dayOfWeek + slot.startTime + slot.endTime}>
          <th scope="row">{slot.dayOfWeek.slice(0,3)}<small>{slot.startTime.slice(0,5)}–{slot.endTime.slice(0,5)}</small></th>
          {rooms.map(room => {
            const lessons = visible.filter(l => l.room.roomName === room.roomName && l.timeSlot.dayOfWeek === slot.dayOfWeek
              && l.timeSlot.startTime === slot.startTime && l.timeSlot.endTime === slot.endTime)
            return <td key={room.roomName} className={lessons.length ? '' : 'vacant'}>
              {lessons.map(l => {
                const conflict = assigned.some(other => conflicts(l, other))
                return <div key={l.id} className={'lesson ' + (conflict ? 'conflict' : 'subject' + subjects.indexOf(l.subject) % 5)}>
                  <small className="mobile-room">{room.roomName}</small>
                  <strong>{l.subject}</strong> {conflict && <b className="bad">Conflict</b>}
                  <small>{l.teacher} · {l.studentGroup}</small>
                </div>
              })}
            </td>
          })}
        </tr>)}</tbody>
      </table>}
    {!!unassigned.length && <p className="bad">Unassigned lessons — {unassigned.map(l => l.subject).join(', ')}</p>}
  </>
}

export default function TimetablePage() {
  return <SolverPage id="timetable" metrics={s => ({
    'Lessons assigned': s.lessonList.filter(l => l.timeSlot && l.room).length + ' / ' + s.lessonList.length,
    Rooms: s.roomList.length, 'Time slots': s.timeSlotList.length,
  })}>
    {solution => <Schedule solution={solution}/>}
  </SolverPage>
}
