package com.trackmycareer.repository;

import com.trackmycareer.entity.Note;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByJobUserIdOrderByCreatedAtDesc(Long userId);
}
