    package com.waiz.ecommerce.repository;

    import com.waiz.ecommerce.model.PurchaseOrder;
    import org.springframework.data.jpa.repository.JpaRepository;
    import java.util.List;

    public interface OrderRepository extends JpaRepository<PurchaseOrder, Long> {
        List<PurchaseOrder> findByUserId(Long userId);
    }