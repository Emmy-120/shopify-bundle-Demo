(function (){
  function $(sel, root){ return (root || document).querySelector(sel); }
  function $all(sel, root){ return Array.from((root || document).querySelectorAll(sel)); }

  function formatMoney(amount){
    return amount.toLocaleString(undefined, {style: 'currency', currency: window.Shopify && Shopify.currency && Shopify.currency.active ? Shopify.currency.active : 'USD'});
  }

  // Discount rules (client-side demo): e.g., 10% off when total quantity >= 3
  function computeDiscount(totalQty, subtotal){
    var discount = 0;
    if(totalQty >= 3) discount = subtotal * 0.10; // 10% off demo rule
    return discount;
  }

  function initBundle(sectionEl, data){
    var sectionId = data.section_id;
    var selectorRoot = '#product-bundle-' + sectionId;
    var selects = $all(selectorRoot + ' .bundle-select');
    var qtys = $all(selectorRoot + ' .bundle-qty');
    var subtotalEl = $('#bundle-subtotal-' + sectionId);
    var discountEl = $('#bundle-discount-' + sectionId);
    var addBtn = $('#bundle-add-to-cart-' + sectionId);

    function computeSubtotal(){
      var total = 0;
      var totalQty = 0;
      selects.forEach(function(s, idx){
        var q = parseInt((qtys[idx] && qtys[idx].value) || 0, 10);
        var selected = s.options[s.selectedIndex];
        var price = parseFloat(selected.getAttribute('data-price')) || 0;
        total += price * q;
        totalQty += q;
      });
      var discount = computeDiscount(totalQty, total);
      subtotalEl.textContent = formatMoney(total - discount);
      if(discount > 0){
        discountEl.style.display = 'block';
        discountEl.querySelector('span').textContent = formatMoney(discount);
      } else {
        discountEl.style.display = 'none';
      }
      return { subtotal: total, discount: discount, final: total - discount, qty: totalQty };
    }

    selects.forEach(function(s){ s.addEventListener('change', computeSubtotal); });
    qtys.forEach(function(q){ q.addEventListener('change', computeSubtotal); });
    computeSubtotal();

    addBtn.addEventListener('click', function(){
      var computed = computeSubtotal();
      var items = [];
      selects.forEach(function(s, idx){
        var q = parseInt((qtys[idx] && qtys[idx].value) || 0, 10);
        if(q <= 0) return;
        items.push({ id: s.value, quantity: q });
      });

      if(data.bundle_product_id){
        // Add single bundle product with properties describing composition
        var properties = {};
        selects.forEach(function(s, idx){
          var q = parseInt((qtys[idx] && qtys[idx].value) || 0, 10);
          if(q <= 0) return;
          var optIndex = idx + 1;
          var selected = s.options[s.selectedIndex];
          properties['bundle_item_' + optIndex] = selected.text + ' x' + q;
        });
        if(computed.discount > 0){
          properties['bundle_discount'] = computed.discount.toFixed(2);
        }
        // POST add single bundle product
        fetch('/cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: data.bundle_product_id, quantity: 1, properties: properties })
        }).then(function(res){
          if(!res.ok) throw new Error('Add failed');
          return res.json();
        }).then(function(){ window.location = '/cart'; })
        .catch(function(err){ alert('Error adding bundle: ' + err); });
      } else {
        // Add multiple line items sequentially
        (function addRecursive(idx){
          if(idx >= items.length) { window.location = '/cart'; return; }
          var item = items[idx];
          fetch('/cart/add.js', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: item.id, quantity: item.quantity })
          }).then(function(res){
            if(!res.ok) throw new Error('Add failed');
            return res.json();
          }).then(function(){ addRecursive(idx+1); })
          .catch(function(err){ alert('Error adding to cart: ' + err); });
        })(0);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    var scripts = document.querySelectorAll('script[type="application/json"][id^="bundle-data-"]');
    scripts.forEach(function(s){
      try{
        var data = JSON.parse(s.textContent);
        var el = document.getElementById('product-bundle-' + data.section_id);
        if(el) initBundle(el, data);
      }catch(e){ console.error('bundle json parse error', e); }
    });
  });
})();