package com.escaperentals.backend.repository;

import com.escaperentals.backend.entity.CommentReply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentReplyRepository extends JpaRepository<CommentReply, Long> {
    List<CommentReply> findByCommentIdAndIsVisible(Long commentId, Boolean isVisible);
}
