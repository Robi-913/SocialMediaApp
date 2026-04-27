package com.example.demo.entity.neo4j;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.core.schema.Property;
import org.springframework.data.neo4j.core.schema.Relationship;

import java.util.ArrayList;
import java.util.List;

@Node("User")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserNode {

    @Id
    private Long id;

    @Property("email")
    private String email;

    @Property("username")
    private String username;

    @Property("firstName")
    private String firstName;

    @Property("lastName")
    private String lastName;

    @Property("avatarUrl")
    private String avatarUrl;

    @Relationship(type = "FRIENDS_WITH", direction = Relationship.Direction.OUTGOING)
    @Builder.Default
    private List<UserNode> friends = new ArrayList<>();
}