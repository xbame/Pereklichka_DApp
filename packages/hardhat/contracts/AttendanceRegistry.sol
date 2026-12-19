// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract AttendanceRegistry {
    enum Status { Unmarked, Present, Absent }

    address private immutable instructor;
    mapping(uint256 => Status) private attendance;
    uint256 private presentCount;
    uint256 private absentCount;

    event AttendanceRecorded(uint256 indexed studentId, Status status);

    constructor() {
        instructor = msg.sender;
    }

    function recordAttendance(uint256 studentId, bool present) external {
        require(msg.sender == instructor, "Only instructor");
        require(studentId != 0, "Student ID is zero");
        require(attendance[studentId] == Status.Unmarked, "Attendance already recorded");

        Status status = present ? Status.Present : Status.Absent;
        attendance[studentId] = status;
        if (present) {
            presentCount += 1;
        } else {
            absentCount += 1;
        }
        emit AttendanceRecorded(studentId, status);
    }

    function getStatus(uint256 studentId) external view returns (Status) {
        return attendance[studentId];
    }

    function getTotals() external view returns (uint256 present, uint256 absent) {
        return (presentCount, absentCount);
    }
}
