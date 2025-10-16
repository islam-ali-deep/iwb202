function toggleDetails(index) {
    const detail = document.getElementById('details-' + index);
    
    if (detail) {
        if (detail.style.display === 'block') {
            detail.style.display = 'none';
        } else {
            detail.style.display = 'block';
        }
    }
}
$(document).ready(function(){
    $("#submitBtn").click(function(){

        let isValid = true;
        $(".error").text(""); 
        let name = $("#appName").val().trim();
        let company = $("#company").val().trim();
        let website = $("#website").val().trim();
        let free = $("input[name='free']:checked").val();
        let field = $("#field").val();
        let desc = $("#description").val().trim();
        if(!/^[A-Za-z]+$/.test(name)){
            $("#nameError").text("❌ اسم التطبيق يجب أن يكون أحرف إنكليزية فقط وبدون فراغات");
            isValid = false;
        }
        if(!/^[A-Za-z\s]+$/.test(company)){
            $("#companyError").text("❌ اسم الشركة يجب أن يكون أحرف إنكليزية فقط");
            isValid = false;
        }
        if(!/^https?:\/\/.+\..+/.test(website)){
            $("#websiteError").text("❌ أدخل رابط موقع صحيح يبدأ بـ http أو https");
            isValid = false;
        }
        if(!free){
            $("#freeError").text("❌ اختر مجاني أم لا");
            isValid = false;
        }
        if(field === ""){
            $("#fieldError").text("❌ اختر مجال الاستخدام");
            isValid = false;
        }
        if(desc.length < 10){
            $("#descError").text("❌ الشرح يجب أن يكون على الأقل 10 أحرف");
            isValid = false;
        }
        if(isValid){
            let appData = {
                name: name,
                company: company,
                website: website,
                free: free,
                field: field,
                desc: desc
            };
            try{
                const existing = localStorage.getItem('apps');
                let apps = existing ? JSON.parse(existing) : [];
                if(!Array.isArray(apps)) apps = [];
                apps.push(appData);
                localStorage.setItem('apps', JSON.stringify(apps));
            }catch(e){
                localStorage.setItem('apps', JSON.stringify([appData]));
            }
            window.location.href = "apps.html";
        }
    });
});

$(function(){
    function esc(s){
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

 function renderApps() {
    try {
        // التحقق إذا في تطبيق جديد مضاف من صفحة الإضافة
        const single = localStorage.getItem('newApp');
        if (single) {
            try {
                const parsedSingle = JSON.parse(single);
                const existing = localStorage.getItem('apps');
                let apps = existing ? JSON.parse(existing) : [];
                if (!Array.isArray(apps)) apps = [];
                apps.push(parsedSingle);
                localStorage.setItem('apps', JSON.stringify(apps));
            } catch (e) { }
            localStorage.removeItem('newApp');
        }

        // جلب كل التطبيقات المخزنة
        const data = localStorage.getItem('apps');
        const $table = $('table');
        $table.find('tr[data-added="true"]').remove();
        if (!data) return;

        const apps = JSON.parse(data);
        if (!Array.isArray(apps) || !apps.length) return;

        apps.forEach(function (app, appIndex) {
            const idx = $table.find('.details').length;

            // تحديد إذا التطبيق مجاني أو لا
            const freeIcon = app.free === 'yes'
                ? '<i class="fas fa-times" style="color:red;"></i>'
                : '<i class="fas fa-check" style="color:green;"></i></';

            const row = `
                <tr data-added="true">
                    <td><input type="checkbox" onclick="toggleDetails(${idx})"></td>
                    <td>${freeIcon}</td>
                    <td>${esc(app.field)}</td>
                    <td>${esc(app.company)}</td>
                    <td>${esc(app.name)}
                        <button class="delete-btn" data-index="${appIndex}" title="حذف" style="margin-left:8px;background:transparent;border:none;color:#ff6666;cursor:pointer">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;

            const details = `
                <tr data-added="true">
                    <td colspan="5">
                        <div class="details" id="details-${idx}" style="display:none">
                            <p><strong>عنوان الموقع الإلكتروني:</strong> 
                                <a href="${esc(app.website)}" target="_blank">${esc(app.website)}</a>
                            </p>
                            <p><strong>:شرح مختصر</strong></p>
                            <div>${esc(app.desc)}</div>
                        </div>
                    </td>
                </tr>
            `;

            $table.append(row);
            $table.append(details);
        });
    } catch (e) {
        console.error('Error rendering stored apps:', e);
    }
}

// حذف التطبيق عند الضغط على زر الحذف
$(document).on('click', '.delete-btn', function (e) {
    e.preventDefault();
    const i = Number($(this).data('index'));
    try {
        const existing = localStorage.getItem('apps');
        let apps = existing ? JSON.parse(existing) : [];
        if (Array.isArray(apps) && apps.length > i && i >= 0) {
            apps.splice(i, 1);
            localStorage.setItem('apps', JSON.stringify(apps));
        }
    } catch (err) {
        console.error('Error deleting app:', err);
    }
    renderApps();
});

// دالة عرض وإخفاء التفاصيل
function toggleDetails(index) {
    const $details = $(`#details-${index}`);
    if ($details.is(':visible')) {
        $details.slideUp();
    } else {
        $('.details').slideUp(); // إغلاق أي تفاصيل مفتوحة أخرى
        $details.slideDown();
    }
}

renderApps();

// دالة حماية النصوص من إدخال HTML
function esc(str) {
    return (str || '').replace(/[&<>"']/g, function (m) {
        return ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[m];
    });
}
});