package com.trackmycareer.service;

import com.trackmycareer.dto.NoteRequest;
import com.trackmycareer.dto.NoteResponse;
import com.trackmycareer.entity.Job;
import com.trackmycareer.entity.Note;
import com.trackmycareer.entity.User;
import com.trackmycareer.repository.JobRepository;
import com.trackmycareer.repository.NoteRepository;
import com.trackmycareer.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NoteService {

    private final NoteRepository noteRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public NoteService(NoteRepository noteRepository, JobRepository jobRepository, UserRepository userRepository) {
        this.noteRepository = noteRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<NoteResponse> list(String username) {
        User user = resolveUser(username);
        return noteRepository.findByJobUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public NoteResponse create(String username, NoteRequest request) {
        User user = resolveUser(username);
        Job job = loadOwnedJob(user, request.jobId());

        Note note = new Note();
        note.setJob(job);
        note.setNote(request.note());
        note.setCreatedAt(Instant.now());

        return toResponse(noteRepository.save(note));
    }

    @Transactional
    public NoteResponse update(String username, Long noteId, NoteRequest request) {
        User user = resolveUser(username);
        Note note = loadOwnedNote(user, noteId);
        Job job = loadOwnedJob(user, request.jobId());

        note.setJob(job);
        note.setNote(request.note());

        return toResponse(noteRepository.save(note));
    }

    @Transactional
    public void delete(String username, Long noteId) {
        User user = resolveUser(username);
        Note note = loadOwnedNote(user, noteId);
        noteRepository.delete(note);
    }

    private Job loadOwnedJob(User user, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (!job.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found");
        }
        return job;
    }

    private Note loadOwnedNote(User user, Long noteId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));
        if (!note.getJob().getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found");
        }
        return note;
    }

    private User resolveUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    private NoteResponse toResponse(Note note) {
        Job job = note.getJob();
        return new NoteResponse(
                note.getId(),
                note.getNote(),
                note.getCreatedAt(),
                job.getId(),
                job.getJobTitle(),
                job.getCompany().getCompanyName());
    }
}
