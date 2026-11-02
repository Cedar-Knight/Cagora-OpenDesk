package com;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Real MySQL regression checks. Start the local F0 database and export
 * CAGORA_F0_DB_PASSWORD before running Maven. Every test uses dedicated accounts
 * and a rolled-back transaction; existing accounts and content are left intact.
 */
@SpringBootTest(classes = CagoraBackEndApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("f0")
@Transactional
class CagoraApiIntegrationTests {
    private static final String PASSWORD = "TestPass26!";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate db;

    @Test
    void registrationGeneratesIdAndSessionAndRejectsDuplicates() throws Exception {
        Actor user = register();
        JsonNode me = request(get("/user/me").session(user.session()), 200);
        assertThat(me.path("id").asInt()).isEqualTo(user.id());
        assertThat(me.path("username").asText()).isEqualTo(user.username());
        assertNoPassword(me);
        String stored = db.queryForObject("SELECT user_password FROM users WHERE user_id = ?", String.class, user.id());
        assertThat(stored).isNotBlank().isNotEqualTo(PASSWORD);

        request(post("/user/register").contentType("application/json").content(json.writeValueAsString(
                Map.of("username", user.username(), "password", PASSWORD, "email", user.username() + "@example.test"))), 409);
        assertThat(db.queryForObject("SELECT COUNT(*) FROM users WHERE user_name = ?", Integer.class, user.username())).isEqualTo(1);
    }

    @Test
    void loginChecksDatabasePasswordAndLogoutEndsSession() throws Exception {
        Actor user = register();
        request(post("/user/login").contentType("application/json").content(json.writeValueAsString(
                Map.of("username", user.username(), "password", "wrong-password"))), 401);
        request(post("/user/login").contentType("application/json").content(json.writeValueAsString(
                Map.of("username", name(), "password", PASSWORD))), 401);

        MvcResult login = mvc.perform(post("/user/login").contentType("application/json").content(json.writeValueAsString(
                        Map.of("username", user.username(), "password", PASSWORD))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.code").value(200)).andReturn();
        MockHttpSession session = (MockHttpSession) login.getRequest().getSession(false);
        assertThat(session).isNotNull();
        assertNoPassword(json.readTree(login.getResponse().getContentAsString()).path("data"));
        request(get("/user/me").session(session), 200);
        request(post("/user/logout").session(session), 200);
        assertThat(session.isInvalid()).isTrue();
        request(get("/user/me"), 401);
    }

    @Test
    void legacyPasswordUpgradesOnlyAfterCorrectLogin() throws Exception {
        String username = name();
        db.update("INSERT INTO users(user_name,user_password,email,enrollment_date) VALUES(?,?,?,CURRENT_TIMESTAMP)",
                username, PASSWORD, username + "@example.test");
        request(post("/user/login").contentType("application/json").content(json.writeValueAsString(
                Map.of("username", username, "password", "incorrect"))), 401);
        assertThat(db.queryForObject("SELECT user_password FROM users WHERE user_name = ?", String.class, username)).isEqualTo(PASSWORD);
        request(post("/user/login").contentType("application/json").content(json.writeValueAsString(
                Map.of("username", username, "password", PASSWORD))), 200);
        assertThat(db.queryForObject("SELECT user_password FROM users WHERE user_name = ?", String.class, username)).isNotEqualTo(PASSWORD);
    }

    @Test
    void profilePersistsPartialChangesWithoutChangingPasswordOrBalance() throws Exception {
        Actor owner = register();
        Actor other = register();
        String passwordBefore = db.queryForObject("SELECT user_password FROM users WHERE user_id = ?", String.class, owner.id());
        setBalance(owner, "42.50");
        request(put("/user/profile/" + owner.id()).session(owner.session()).contentType("application/json")
                .content(json.writeValueAsString(Map.of("bio", "Updated biography", "password", "replacement", "user_balance", 9000))), 200);
        JsonNode after = request(get("/user/me").session(owner.session()), 200);
        assertThat(after.path("username").asText()).isEqualTo(owner.username());
        assertThat(after.path("email").asText()).isEqualTo(owner.username() + "@example.test");
        assertThat(after.path("bio").asText()).isEqualTo("Updated biography");
        assertThat(password(owner)).isEqualTo(passwordBefore);
        assertThat(balance(owner)).isEqualByComparingTo("42.50");
        assertNoPassword(after);

        request(put("/user/profile/" + owner.id()).session(other.session()).contentType("application/json").content("{\"bio\":\"intruder\"}"), 403);
        request(put("/user/profile/" + owner.id()).session(owner.session()).contentType("application/json")
                .content(json.writeValueAsString(Map.of("username", other.username()))), 409);
        assertThat(request(get("/user/me").session(owner.session()), 200).path("bio").asText()).isEqualTo("Updated biography");
        request(post("/user/login").contentType("application/json").content(json.writeValueAsString(
                Map.of("username", owner.username(), "password", PASSWORD))), 200);
    }

    @Test
    void accountValidationAndOwnershipRejectInvalidWrites() throws Exception {
        for (Map<String, String> body : new Map[] {
                Map.of("username", "ab", "password", PASSWORD, "email", "valid@example.test"),
                Map.of("username", name(), "password", "123", "email", "valid@example.test"),
                Map.of("username", name(), "password", PASSWORD, "email", "not-an-email"),
                Map.of("username", name(), "password", PASSWORD) }) {
            request(post("/user/register").contentType("application/json").content(json.writeValueAsString(body)), 400);
        }
        Actor owner = register();
        Actor other = register();
        request(put("/user/profile/" + owner.id()).session(owner.session()).contentType("application/json").content("{\"email\":\"invalid\"}"), 400);
        request(put("/user/profile/" + owner.id()).contentType("application/json").content("{\"bio\":\"anonymous\"}"), 401);
        request(delete("/user/delete/" + owner.id()).session(other.session()), 403);
        request(delete("/user/delete/" + owner.id()), 401);
        request(delete("/user/delete/" + owner.id()).session(owner.session()), 200);
        assertThat(db.queryForObject("SELECT COUNT(*) FROM users WHERE user_id = ?", Integer.class, owner.id())).isZero();
    }

    @Test
    void postsHaveGeneratedIdsListsAndPersistedOwnerCheckedCrud() throws Exception {
        Actor owner = register();
        Actor other = register();
        JsonNode created = request(post("/post/publish").session(owner.session()).contentType("application/json")
                .content(json.writeValueAsString(Map.of("title", "First post", "content", "Original body", "userId", other.id()))), 200);
        int id = created.path("id").asInt();
        int secondId = createPost(owner);
        assertThat(id).isPositive().isNotEqualTo(secondId);
        assertThat(created.path("userId").asInt()).isEqualTo(owner.id());
        assertThat(created.path("username").asText()).isEqualTo(owner.username());
        assertThat(created.path("createdAt").asText()).isNotBlank();
        assertThat(created.path("comments").isArray()).isTrue();
        assertListContains(request(get("/post/browse"), 200), id, secondId);
        assertThat(request(get("/post/" + id), 200).path("content").asText()).isEqualTo("Original body");
        request(put("/post/update/" + id).session(other.session()).contentType("application/json").content("{\"title\":\"stolen\",\"content\":\"bad\"}"), 403);
        request(delete("/post/delete/" + id).session(other.session()), 403);
        request(put("/post/update/" + id).session(owner.session()).contentType("application/json").content("{\"title\":\"Revised title\",\"content\":\"Revised body\"}"), 200);
        assertThat(request(get("/post/" + id), 200).path("title").asText()).isEqualTo("Revised title");
        request(delete("/post/delete/" + id).session(owner.session()), 200);
        request(get("/post/" + id), 404);
        request(get("/post/" + secondId), 200);
    }

    @Test
    void commentsUseSessionOwnerAndParentAndEnforceCommentOwnership() throws Exception {
        Actor owner = register();
        Actor commenter = register();
        int postId = createPost(owner);
        JsonNode created = request(post("/post/" + postId + "/comment/create").session(commenter.session()).contentType("application/json")
                .content(json.writeValueAsString(Map.of("content", "A real comment", "userId", owner.id(), "commodityId", 999999))), 200);
        int commentId = created.path("id").asInt();
        assertThat(commentId).isPositive();
        assertThat(created.path("userId").asInt()).isEqualTo(commenter.id());
        assertThat(created.path("username").asText()).isEqualTo(commenter.username());
        assertListContains(request(get("/post/" + postId), 200).path("comments"), commentId);
        request(put("/comment/update/" + commentId).session(owner.session()).contentType("application/json").content("{\"content\":\"stolen\"}"), 403);
        request(delete("/comment/delete/" + commentId).session(owner.session()), 403);
        request(put("/comment/update/" + commentId).session(commenter.session()).contentType("application/json").content("{\"content\":\"Edited comment\"}"), 200);
        assertThat(request(get("/post/" + postId), 200).path("comments").get(0).path("content").asText()).isEqualTo("Edited comment");
        request(delete("/comment/delete/" + commentId).session(commenter.session()), 200);
        assertThat(request(get("/post/" + postId), 200).path("comments").isEmpty()).isTrue();
        request(delete("/comment/delete/" + commentId).session(commenter.session()), 404);
    }

    @Test
    void likesAreStoredOncePerAccountAndDeletedWithPost() throws Exception {
        Actor owner = register();
        Actor other = register();
        int postId = createPost(owner);
        assertThat(request(post("/post/" + postId + "/like").session(owner.session()), 200).path("likes").asInt()).isEqualTo(1);
        assertThat(request(post("/post/" + postId + "/like").session(owner.session()), 200).path("likes").asInt()).isEqualTo(1);
        request(post("/post/" + postId + "/like").session(other.session()), 200);
        assertThat(request(get("/post/" + postId), 200).path("likes").asInt()).isEqualTo(2);
        request(post("/post/" + postId + "/comment/create").session(other.session()).contentType("application/json").content("{\"content\":\"To cascade\"}"), 200);
        request(delete("/post/delete/" + postId).session(owner.session()), 200);
        assertThat(db.queryForObject("SELECT COUNT(*) FROM post_likes WHERE post_id = ?", Integer.class, postId)).isZero();
        assertThat(db.queryForObject("SELECT COUNT(*) FROM comments WHERE post_id = ?", Integer.class, postId)).isZero();
    }

    @Test
    void productsAndReviewsPersistWithNumericPricesAndOwnerChecks() throws Exception {
        Actor seller = register();
        Actor reviewer = register();
        int productId = createProduct(seller, "12.50", 3);
        int secondId = createProduct(seller, "1.20", 1);
        JsonNode product = request(get("/commodity/" + productId), 200);
        assertThat(product.path("price").isNumber()).isTrue();
        assertThat(product.path("price").decimalValue()).isEqualByComparingTo("12.50");
        assertThat(product.path("reviews").isArray()).isTrue();
        assertListContains(request(get("/commodity/browse"), 200), productId, secondId);
        request(put("/commodity/update/" + productId).session(reviewer.session()).contentType("application/json").content(productBody("2.00", 1)), 403);
        request(delete("/commodity/delete/" + productId).session(reviewer.session()), 403);
        request(put("/commodity/update/" + productId).session(seller.session()).contentType("application/json").content(productBody("13.75", 4)), 200);
        assertThat(request(get("/commodity/" + productId), 200).path("price").decimalValue()).isEqualByComparingTo("13.75");

        for (int rating : new int[]{0, 6}) {
            request(post("/commodity/" + productId + "/comment/create").session(reviewer.session()).contentType("application/json")
                    .content(json.writeValueAsString(Map.of("content", "Invalid rating", "rating", rating))), 400);
        }
        JsonNode review = request(post("/commodity/" + productId + "/comment/create").session(reviewer.session()).contentType("application/json")
                .content("{\"content\":\"Good item\",\"rating\":5}"), 200);
        int reviewId = review.path("id").asInt();
        assertThat(review.path("rating").asInt()).isEqualTo(5);
        assertListContains(request(get("/commodity/" + productId), 200).path("reviews"), reviewId);
        request(put("/comment/update/" + reviewId).session(reviewer.session()).contentType("application/json").content("{\"content\":\"Bad edit\",\"rating\":6}"), 400);
        request(delete("/commodity/delete/" + productId).session(seller.session()), 200);
        request(get("/commodity/" + productId), 404);
        assertThat(db.queryForObject("SELECT COUNT(*) FROM comments WHERE comment_id = ?", Integer.class, reviewId)).isZero();
    }

    @Test
    void purchaseTransfersBalanceReducesStockAndWritesLedger() throws Exception {
        Actor seller = register();
        Actor buyer = register();
        int productId = createProduct(seller, "12.50", 2);
        setBalance(seller, "3.00");
        setBalance(buyer, "30.00");
        JsonNode result = request(post("/commodity/" + productId + "/purchase").session(buyer.session()), 200);
        assertThat(result.path("stock").asInt()).isEqualTo(1);
        assertThat(balance(buyer)).isEqualByComparingTo("17.50");
        assertThat(balance(seller)).isEqualByComparingTo("15.50");
        assertThat(request(get("/commodity/" + productId), 200).path("stock").asInt()).isEqualTo(1);
        assertThat(request(get("/user/me").session(buyer.session()), 200).path("user_balance").decimalValue()).isEqualByComparingTo("17.50");
        assertThat(db.queryForObject("SELECT COUNT(*) FROM userscommodities WHERE commodity_id = ? AND user_id = ?", Integer.class, productId, buyer.id())).isEqualTo(1);
    }

    @Test
    void invalidPurchasesLeaveBalancesStockAndLedgerUnchanged() throws Exception {
        Actor seller = register();
        Actor buyer = register();
        int productId = createProduct(seller, "12.50", 1);
        setBalance(seller, "30.00");
        request(post("/commodity/" + productId + "/purchase").session(seller.session()), 400);
        request(post("/commodity/" + productId + "/purchase").session(buyer.session()), 400);
        assertThat(balance(buyer)).isEqualByComparingTo("0");
        assertThat(balance(seller)).isEqualByComparingTo("30.00");
        assertThat(request(get("/commodity/" + productId), 200).path("stock").asInt()).isEqualTo(1);
        assertThat(db.queryForObject("SELECT COUNT(*) FROM userscommodities WHERE commodity_id = ?", Integer.class, productId)).isZero();
        setBalance(buyer, "30.00");
        request(post("/commodity/" + productId + "/purchase").session(buyer.session()), 200);
        request(post("/commodity/" + productId + "/purchase").session(buyer.session()), 409);
        assertThat(balance(buyer)).isEqualByComparingTo("17.50");
        assertThat(balance(seller)).isEqualByComparingTo("42.50");
        assertThat(request(get("/commodity/" + productId), 200).path("stock").asInt()).isZero();
        assertThat(db.queryForObject("SELECT COUNT(*) FROM userscommodities WHERE commodity_id = ?", Integer.class, productId)).isEqualTo(1);
    }

    @Test
    void anonymousWritesAndInvalidContentAreRejectedBeforeChangingData() throws Exception {
        Actor owner = register();
        int postId = createPost(owner);
        int productId = createProduct(owner, "5.00", 1);
        request(post("/post/publish").contentType("application/json").content("{\"title\":\"Anon\",\"content\":\"text\"}"), 401);
        request(post("/commodity/create").contentType("application/json").content(productBody("5.00", 1)), 401);
        request(post("/post/" + postId + "/like"), 401);
        request(post("/post/" + postId + "/comment/create").contentType("application/json").content("{\"content\":\"Anonymous\"}"), 401);
        request(post("/commodity/" + productId + "/purchase"), 401);
        request(post("/post/publish").session(owner.session()).contentType("application/json").content("{\"title\":\"   \",\"content\":\"body\"}"), 400);
        request(post("/post/publish").session(owner.session()).contentType("application/json").content("{\"title\":\"title\",\"content\":\"   \"}"), 400);
        request(post("/commodity/create").session(owner.session()).contentType("application/json").content(productBody("-1.00", 1)), 400);
        request(post("/commodity/create").session(owner.session()).contentType("application/json").content(productBody("1.00", -1)), 400);
        request(post("/post/" + postId + "/comment/create").session(owner.session()).contentType("application/json").content("{\"content\":\" \"}"), 400);
        request(get("/post/2147483647"), 404);
        request(get("/commodity/2147483647"), 404);
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void simultaneousPurchasesCannotOversellLastItem() throws Exception {
        Actor seller = null, buyerA = null, buyerB = null;
        Integer productId = null;
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            seller = register(); buyerA = register(); buyerB = register();
            productId = createProduct(seller, "7.25", 1);
            setBalance(buyerA, "50.00"); setBalance(buyerB, "50.00");
            CountDownLatch ready = new CountDownLatch(2);
            CountDownLatch start = new CountDownLatch(1);
            final int item = productId;
            final Actor first = buyerA, second = buyerB;
            Future<Integer> a = pool.submit(() -> {
                ready.countDown(); start.await();
                return mvc.perform(post("/commodity/" + item + "/purchase").session(first.session()))
                        .andReturn().getResponse().getStatus();
            });
            Future<Integer> b = pool.submit(() -> {
                ready.countDown(); start.await();
                return mvc.perform(post("/commodity/" + item + "/purchase").session(second.session()))
                        .andReturn().getResponse().getStatus();
            });
            assertThat(ready.await(10, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            assertThat(java.util.List.of(a.get(20, TimeUnit.SECONDS), b.get(20, TimeUnit.SECONDS)))
                    .containsExactlyInAnyOrder(200, 409);
            assertThat(request(get("/commodity/" + item), 200).path("stock").asInt()).isZero();
            assertThat(balance(seller)).isEqualByComparingTo("7.25");
            assertThat(balance(buyerA).add(balance(buyerB))).isEqualByComparingTo("92.75");
            assertThat(db.queryForObject("SELECT COUNT(*) FROM userscommodities WHERE commodity_id=?", Integer.class, item)).isEqualTo(1);
        } finally {
            pool.shutdownNow();
            pool.awaitTermination(20, TimeUnit.SECONDS);
            if (productId != null) db.update("DELETE FROM userscommodities WHERE commodity_id=?", productId);
            if (buyerA != null) db.update("DELETE FROM users WHERE user_id=?", buyerA.id());
            if (buyerB != null) db.update("DELETE FROM users WHERE user_id=?", buyerB.id());
            if (seller != null) db.update("DELETE FROM users WHERE user_id=?", seller.id());
        }
    }

    @Test
    void invalidJsonNumbersAndCrossSiteWritesAreRejected() throws Exception {
        Actor user = register();
        request(post("/commodity/create").session(user.session()).contentType("application/json")
                .content("{\"name\":\"Fractional stock\",\"description\":\"Invalid quantity\",\"price\":1,\"stock\":1.5}"), 400);
        mvc.perform(post("/user/login").header("Origin", "https://untrusted.example")
                        .contentType("application/json").content(json.writeValueAsString(Map.of("username", user.username(), "password", PASSWORD))))
                .andExpect(status().isForbidden());
    }

    private Actor register() throws Exception {
        String username = name();
        MvcResult response = mvc.perform(post("/user/register").contentType("application/json").content(json.writeValueAsString(
                        Map.of("username", username, "password", PASSWORD, "email", username + "@example.test"))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.code").value(200)).andReturn();
        JsonNode user = json.readTree(response.getResponse().getContentAsString()).path("data");
        assertThat(user.path("id").asInt()).isPositive();
        assertNoPassword(user);
        MockHttpSession session = (MockHttpSession) response.getRequest().getSession(false);
        assertThat(session).isNotNull();
        return new Actor(user.path("id").asInt(), username, session);
    }

    private int createPost(Actor owner) throws Exception {
        return request(post("/post/publish").session(owner.session()).contentType("application/json")
                .content("{\"title\":\"Integration post\",\"content\":\"Integration content\"}"), 200).path("id").asInt();
    }

    private int createProduct(Actor seller, String price, int stock) throws Exception {
        return request(post("/commodity/create").session(seller.session()).contentType("application/json")
                .content(productBody(price, stock)), 200).path("id").asInt();
    }

    private String productBody(String price, int stock) throws Exception {
        return json.writeValueAsString(Map.of("name", "Integration item", "description", "Test item description",
                "price", new BigDecimal(price), "stock", stock));
    }

    private JsonNode request(MockHttpServletRequestBuilder request, int code) throws Exception {
        MvcResult result = mvc.perform(request.accept("application/json"))
                .andExpect(status().is(code)).andExpect(jsonPath("$.code").value(code)).andReturn();
        return json.readTree(result.getResponse().getContentAsString()).path("data");
    }

    private void assertNoPassword(JsonNode user) {
        assertThat(user.has("password")).isFalse();
        assertThat(user.has("user_password")).isFalse();
    }

    private void assertListContains(JsonNode list, int... ids) {
        assertThat(list.isArray()).isTrue();
        for (int id : ids) {
            boolean found = false;
            for (JsonNode item : list) found |= item.path("id").asInt() == id;
            assertThat(found).as("Response contains ID %s", id).isTrue();
        }
    }

    private String password(Actor user) {
        return db.queryForObject("SELECT user_password FROM users WHERE user_id = ?", String.class, user.id());
    }

    private BigDecimal balance(Actor user) {
        return db.queryForObject("SELECT user_balance FROM users WHERE user_id = ?", BigDecimal.class, user.id());
    }

    private void setBalance(Actor user, String amount) {
        db.update("UPDATE users SET user_balance = ? WHERE user_id = ?", new BigDecimal(amount), user.id());
    }

    private String name() {
        return "it_" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }

    private record Actor(int id, String username, MockHttpSession session) { }
}
