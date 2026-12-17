export const demos = {
  timetable: {
    title: 'Timetable', seconds: 30, sample: '20 lessons in 3 rooms',
    description: 'Schedule classes around teachers, rooms and student groups.',
    rules: 'Avoid double bookings and reduce gaps between lessons. Teachers prefer to stay in the same room.',
  },
  cloudbalance: {
    title: 'Cloud Balance', seconds: 20, sample: '40 processes on 10 computers',
    description: 'Place workloads on available computers at the lowest cost.',
    rules: 'Keep CPU, memory and bandwidth within capacity. Each active computer adds to the total cost.',
  },
  vehiclerouting: {
    title: 'Vehicle Routing', seconds: 30, sample: '20 stops across 4 vehicles',
    description: 'Find shorter delivery routes that meet customer time windows.',
    rules: 'Stay within vehicle capacity, allow time for each delivery and return to the depot. Distances are straight-line estimates.',
  },
}
