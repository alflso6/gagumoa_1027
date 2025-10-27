package com.example.gagumoa_backend.service;
import com.example.gagumoa_backend.model.Product;
import com.example.gagumoa_backend.model.Review; 
import com.example.gagumoa_backend.repository.ProductRepository; 
import io.github.bonigarcia.wdm.WebDriverManager; 
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.springframework.stereotype.Service;
import org.openqa.selenium.TimeoutException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import org.openqa.selenium.NoAlertPresentException; 
import org.openqa.selenium.UnhandledAlertException; 
import org.openqa.selenium.NoSuchElementException; 
import org.openqa.selenium.JavascriptExecutor; 
import org.jsoup.Jsoup; 
import org.jsoup.nodes.Document; 

@Service
public class WebScrapingService {

    private final ProductRepository productRepository;

    public WebScrapingService(ProductRepository productRepository) {
        this.productRepository = productRepository;
        WebDriverManager.chromedriver().setup(); 
    }

    private WebDriver createWebDriver() {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new");
        
        options.addArguments("--window-size=1920,1080"); 
        options.addArguments("--disable-extensions"); 
        options.addArguments("--disable-setuid-sandbox"); 

        options.addArguments("--no-sandbox"); 
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--disable-gpu");
        
        options.addArguments("--remote-allow-origins=*");
        
        return new ChromeDriver(options);
    }
    
    public void scrapeAndSaveProducts() {
        System.out.println("애플리케이션 시작 시 다나와 스크래핑 작업을 시작합니다.");

        List<Map.Entry<String, String>> targets = List.of(
            Map.entry("침대", "https://search.danawa.com/dsearch.php?query=%EC%B9%A8%EB%8C%80"),
            Map.entry("의자", "https://search.danawa.com/dsearch.php?query=%EC%9D%98%EC%9E%90"),
            Map.entry("책상", "https://search.danawa.com/dsearch.php?query=%EC%B1%85%EC%83%81"),
            Map.entry("소파", "https://search.danawa.com/dsearch.php?query=%EC%86%8C%ED%8C%8C&tab=main"), 
            Map.entry("책장", "https://search.danawa.com/dsearch.php?k1=%EC%B1%85%EC%9E%A5&module=goods&act=dispMain"), 
            Map.entry("옷장", "https://search.danawa.com/dsearch.php?query=%EC%98%B7%EC%9E%A5&tab=main"), 
            Map.entry("서랍장", "https://search.danawa.com/dsearch.php?query=%EC%84%9C%EB%9E%8D%EC%9E%A5&tab=main"), 
            Map.entry("인테리어", "https://search.danawa.com/dsearch.php?query=%EC%9D%B8%ED%85%8C%EB%A6%AC%EC%96%B4")
        );

        List<Product> allProducts = new ArrayList<>();

        for (Map.Entry<String, String> target : targets) {
            WebDriver driver = null;
            try {
                driver = createWebDriver();
                driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(3));
                
                String keyword = target.getKey();
                String url = target.getValue();
                
                System.out.println("키워드 '" + keyword + "' 상품 스크래핑을 시작합니다.");
                
                List<Product> danawaProducts = scrapeDanawaProducts(driver, url, keyword);
                allProducts.addAll(danawaProducts);

            } catch (Exception e) {
                System.err.println("웹 스크래핑 중 치명적인 오류 발생 (키워드: " + target.getKey() + "): " + e.getMessage());
                e.printStackTrace();
            } finally {
                if (driver != null) {
                    driver.quit(); 
                }
            }
        }
        
        // 데이터베이스 저장 및 최종 출력은 드라이버 종료 후 진행
        try {
            productRepository.saveAll(allProducts);
            // 최종 상품 개수 출력
            System.out.println("스크래핑한 총 상품 " + allProducts.size() + "개를 데이터베이스에 저장했습니다.");
        } catch (Exception e) {
             System.err.println("데이터베이스 저장 중 오류 발생: " + e.getMessage());
             e.printStackTrace();
        }
    }

    /**
     * 다나와 상품 정보를 스크래핑하는 메서드 (URL 직접 조작을 통한 페이지네이션 로직)
     */
    private List<Product> scrapeDanawaProducts(WebDriver driver, String initialUrl, String category) {
        List<Product> products = new ArrayList<>();
        
        try {
            // Explicit Wait 시간 40초
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(40));
            
            By productListElementLocator = By.cssSelector(".product_list");

            // 1페이지부터 최대 5페이지까지만 반복하도록 유지
            for (int pageCount = 1; pageCount <= 5; pageCount++) {
                
                String pageUrl = initialUrl;
                if (pageCount > 1) {
                    // 2페이지부터는 &page=N 파라미터를 URL에 직접 추가하여 이동
                    pageUrl = initialUrl + "&page=" + pageCount;
                }
                
                System.out.println("-> " + category + " 상품: " + pageCount + "페이지 스크래핑 중... (URL: " + pageUrl + ")");
                
                driver.get(pageUrl);

                // 1. 페이지 로드를 기다립니다. (상품 요소의 출현 확인)
                try {
                    wait.until(ExpectedConditions.presenceOfElementLocated(productListElementLocator));
                } catch (TimeoutException ex) {
                    System.out.println("-> " + category + " 상품: 페이지에 상품 요소가 나타나지 않아 스크래핑을 종료합니다.");
                    break; 
                }
                
                // 2. 현재 페이지의 모든 상품 엘리먼트를 가져옵니다.
                List<WebElement> productElements = driver.findElements(productListElementLocator); 
                
                // 상품이 없으면 스크래핑을 중단합니다. (마지막 페이지에 도달했음)
                if (productElements.isEmpty()) {
                     System.out.println("-> " + category + " 상품: 상품 목록이 비어있어 스크래핑을 종료합니다.");
                     break;
                }
                
                // 3. 상품 정보 추출 및 리스트에 추가
                for (WebElement element : productElements) {
                    try {
                        String name = "";
                        String priceText = "";
                        String imageUrl = "";
                        String detailUrl = ""; // 상세 URL 변수 선언

                        // 상품 이름
                        WebElement nameElement = element.findElement(By.cssSelector(".prod_name > a"));
                        name = nameElement.getText();
                        // 상세 URL 추출 및 저장 (Deprecated 경고 수정됨)
                        detailUrl = nameElement.getDomAttribute("href"); 
                        
                        // 가격 (확정된 CSS 선택자)
                        priceText = element.findElement(By.cssSelector(".price_sect strong")).getText().replaceAll("[^0-9]", "");

                        // 이미지 URL 추출 (CSS 선택자: .thumb_image img)
                        WebElement imageElement = element.findElement(By.cssSelector(".thumb_image img"));
                        
                        // ⭐⭐⭐ 수정된 로직: data-src를 먼저 시도하고, 없으면 src를 시도합니다. ⭐⭐⭐
                        imageUrl = imageElement.getDomAttribute("data-src");
                        if (imageUrl == null || imageUrl.isEmpty()) {
                            imageUrl = imageElement.getDomAttribute("src");
                        }

                        // ⭐⭐ 고화질 이미지 URL로 변환 로직 수정 (최종) ⭐⭐
                        if (imageUrl != null && !imageUrl.isEmpty()) {
                            // 1. URL에서 쿼리 파라미터(예: ?shrink=...) 제거 (고화질 이미지 요청을 위해 필수)
                            if (imageUrl.contains("?")) {
                                imageUrl = imageUrl.substring(0, imageUrl.indexOf("?"));
                            }
                            
                            // 2. 파일명에 포함된 썸네일 크기 정보 (_숫자. 또는 _M. 등)를 제거하는 로직은 제거 (버그 해결)
                        }
                        // ⭐⭐ 고화질 이미지 URL로 변환 로직 종료 ⭐⭐
                        
                        // ⭐⭐⭐ 추가된 로직: URL이 //로 시작하면 https:를 붙여줍니다. ⭐⭐⭐
                        if (imageUrl != null && imageUrl.startsWith("//")) {
                            imageUrl = "https:" + imageUrl;
                        }
                        
                        // 모든 필수 정보를 가져왔을 때만 저장
                        if (!name.isEmpty() && !priceText.isEmpty()) {
                            Product product = new Product();
                            product.setName(name);
                            product.setBrand("다나와"); 
                            product.setPrice(priceText.isEmpty() ? 0 : Integer.parseInt(priceText));
                            product.setImageUrl(imageUrl);
                            product.setDetailUrl(detailUrl); // detailUrl 저장
                            // ⭐⭐⭐ 추가: 스크래핑 키워드를 카테고리로 저장 ⭐⭐⭐
                            product.setCategory(category); 
                            products.add(product);
                        }

                    } catch (Exception productException) {
                        // 개별 상품 추출 오류는 건너뛰세요.
                    }
                }
                
                // 10페이지 제한 도달 알림
                if (pageCount == 10) {
                     System.out.println("-> " + category + " 상품: 10페이지 제한에 도달하여 스크래핑을 중단합니다.");
                }

            } // end for (pageCount)
            
            System.out.println("-> " + category + " 상품 스크래핑 완료. 총 " + products.size() + "개 수집.");

        } catch (Exception e) {
            System.err.println("다나와 스크래핑 중 오류 발생 (키워드: " + category + "): " + e.getMessage());
            if (e instanceof InterruptedException) {
                 Thread.currentThread().interrupt();
                 throw new RuntimeException("스크래핑 중 스레드 인터럽트 발생", e);
            }
        }
        
        return products;
    }

    /**
     * ⭐ 상품 상세 페이지의 상세 설명 HTML 컨텐츠를 스크래핑하는 메서드 (기존 로직 유지)
     */
    public String scrapeProductDetail(String productDetailUrl) {
        WebDriver driver = null;
        String detailHtml = ""; // 초기화

        // CSS 선택자: 외곽 ID로 먼저 대기하고 내부 요소를 찾습니다.
        By detailExportLocator = By.id("detail_export"); // 외곽 ID
        By detailInnerLocator = By.cssSelector("div.inner"); // 실제 내용이 담긴 요소

        try {
            driver = createWebDriver();
            driver.get(productDetailUrl);

            // Explicit Wait 시간을 40초로 조정
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(40));
            
            try {
                // 1. 외곽 컨테이너가 나타날 때까지 대기
                WebElement detailExportElement = wait.until(ExpectedConditions.presenceOfElementLocated(detailExportLocator));
                
                // 2. JavaScript로 요소를 화면 중앙으로 스크롤하여 로딩을 유도합니다.
                JavascriptExecutor js = (JavascriptExecutor) driver;
                js.executeScript("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", detailExportElement);
                System.out.println("-> 상세 정보 영역으로 스크롤 성공.");

                // 3. 외곽 컨테이너 내부에서 실제 컨텐츠 요소(div.inner)를 찾습니다.
                WebElement detailInnerElement = detailExportElement.findElement(detailInnerLocator);

                // 4. 요소의 내부 HTML을 가져옵니다. (JavascriptExecutor 사용)
                detailHtml = (String) js.executeScript("return arguments[0].innerHTML;", detailInnerElement); 
                
                // 디버깅 로그: null 체크 추가로 NPE 방지
                if (detailHtml == null) {
                    System.out.println("-> [DEBUG] 상세 HTML이 null입니다. 요소의 innerHTML을 가져오지 못했습니다.");
                    detailHtml = ""; // 프론트엔드로 빈 문자열을 반환하도록 재할당
                }
                
                System.out.println("-> [DEBUG] 상세 HTML 길이: " + detailHtml.length());
                if (detailHtml.length() > 0) {
                     // 첫 100자만 출력하여 내용 확인
                     System.out.println("-> [DEBUG] 상세 HTML 내용 미리보기: " + detailHtml.substring(0, Math.min(detailHtml.length(), 100)));
                } else {
                     System.out.println("-> [DEBUG] 상세 HTML이 비어있습니다. 상품 페이지에 상세 정보가 없을 수 있습니다.");
                }
                
            } catch (TimeoutException ex) {
                System.out.println("상품 상세 설명 외곽 요소(detail_export)가 40초 내에 나타나지 않아 스크래핑을 종료합니다.");
            } catch (NoSuchElementException ex) {
                // detailExportElement는 찾았으나, 그 안의 div.inner를 찾지 못한 경우
                System.out.println("상품 상세 설명 내부 컨텐츠(div.inner)를 찾을 수 없습니다. (URL: " + productDetailUrl + ")");
            }

        } catch (Exception e) {
            System.err.println("상품 상세 설명 스크래핑 중 오류 발생 (URL: " + productDetailUrl + "): " + e.getMessage());
        } finally {
            if (driver != null) {
                driver.quit();
            }
        }

        return detailHtml;
    }
    
    /**
     * ⭐⭐⭐ 상품 상세 스펙 HTML 컨텐츠를 스크래핑하는 새로운 메서드 추가 ⭐⭐⭐
     */
    public String scrapeProductSpecs(String productDetailUrl) {
        WebDriver driver = null;
        String specHtml = ""; 

        // CSS 선택자: 스펙 테이블 컨테이너
        By specContainerLocator = By.cssSelector(".prod_spec"); // ⭐ 제공된 HTML의 최상위 클래스

        try {
            driver = createWebDriver();
            driver.get(productDetailUrl);

            // Explicit Wait 시간을 40초로 조정
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(40));
            JavascriptExecutor js = (JavascriptExecutor) driver;

            try {
                // 1. 스펙 컨테이너가 나타날 때까지 대기
                WebElement specContainerElement = wait.until(ExpectedConditions.presenceOfElementLocated(specContainerLocator));
                
                // 2. JavaScript로 요소를 화면 중앙으로 스크롤하여 로딩을 유도합니다.
                js.executeScript("arguments[0].scrollIntoView({behavior: 'smooth', block: 'center'});", specContainerElement);
                System.out.println("-> 상세 스펙 영역으로 스크롤 성공.");

                // 3. 요소의 내부 HTML을 가져옵니다. (JavascriptExecutor 사용)
                specHtml = (String) js.executeScript("return arguments[0].innerHTML;", specContainerElement); 
                
                // 디버깅 로그: null 체크 추가로 NPE 방지
                if (specHtml == null) {
                    System.out.println("-> [DEBUG] 상세 스펙 HTML이 null입니다. 요소의 innerHTML을 가져오지 못했습니다.");
                    specHtml = ""; 
                }
                
                // ⭐⭐ Jsoup을 사용하여 불필요한 제목 제거 (수정된 로직) ⭐⭐
                if (!specHtml.isEmpty()) {
                    Document doc = Jsoup.parseBodyFragment(specHtml);
                    
                    // ⭐⭐ 수정 1: 캡션 태그를 직접 타겟팅하여 삭제합니다. (캡션 외부 요소 제거를 위해 아래 로직 추가) ⭐⭐
                    doc.select("caption").remove(); 
                    
                    // ⭐⭐ 수정 2: "상품 상세 스펙" 및 "상품 상세 정보 제공" 텍스트를 포함하는 모든 요소를 제거 (가장 강력한 제거) ⭐⭐
                    doc.select("*").forEach(el -> {
                        String text = el.text().trim();
                        // 텍스트를 포함하는 요소를 찾아서 제거
                        if (text.contains("상품 상세 스펙") || text.contains("상품 상세 정보 제공")) {
                            el.remove();
                        }
                    });
                    
                    // 클리닝된 HTML 조각을 다시 문자열로 가져옵니다.
                    specHtml = doc.body().html();
                }
                // ⭐⭐ Jsoup 클리닝 로직 종료 ⭐⭐
                
                System.out.println("-> [DEBUG] 상세 스펙 HTML 길이: " + specHtml.length());
                if (specHtml.length() > 0) {
                     // 첫 100자만 출력하여 내용 확인
                     System.out.println("-> [DEBUG] 상세 스펙 내용 미리보기: " + specHtml.substring(0, Math.min(specHtml.length(), 100)));
                } else {
                     System.out.println("-> [DEBUG] 상세 스펙이 비어있습니다. 상품 페이지에 상세 스펙이 없을 수 있습니다.");
                }
                
            } catch (TimeoutException ex) {
                System.out.println("상품 상세 스펙 요소(prod_spec)가 40초 내에 나타나지 않아 스크래핑을 종료합니다.");
            } catch (NoSuchElementException ex) {
                System.out.println("상품 상세 스펙 컨텐츠를 찾을 수 없습니다. (URL: " + productDetailUrl + ")");
            }

        } catch (Exception e) {
            System.err.println("상품 상세 스펙 스크래핑 중 오류 발생 (URL: " + productDetailUrl + "): " + e.getMessage());
        } finally {
            if (driver != null) {
                driver.quit();
            }
        }

        return specHtml;
    }
    
    /**
     * ⭐ 리뷰 데이터를 스크래핑하는 메서드 
     */
    public List<Review> scrapeProductReviews(String productDetailUrl) {
        WebDriver driver = null;
        List<Review> reviews = new ArrayList<>();

        try {
            driver = createWebDriver();
            driver.get(productDetailUrl);
            
            // Alert Handling: URL 접속 후 발생할 수 있는 팝업 경고창을 닫습니다.
            try {
                driver.switchTo().alert().dismiss();
                System.out.println("페이지 로드 후 예상된 경고창(Alert)을 닫았습니다.");
            } catch (NoAlertPresentException | UnhandledAlertException e) {
                // Alert이 없거나 Alert이 떠 있지만 무시할 수 있는 경우
            }
            
            // Explicit Wait 시간 20초 설정
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(20));
            // 리뷰 목록 요소가 나타날 때까지 대기
            By reviewListLocator = By.cssSelector("ul.rvw_list > li.danawa-prodBlog-companyReview-clazz-more");
            
            try {
                wait.until(ExpectedConditions.presenceOfElementLocated(reviewListLocator));
            } catch (TimeoutException ex) {
                System.out.println("리뷰 목록 요소가 20초 내에 나타나지 않아 스크래핑을 종료합니다.");
                return reviews;
            }

            // 모든 리뷰 항목 엘리먼트 가져오기 (제공된 HTML 기반 CSS 선택자)
            List<WebElement> reviewElements = driver.findElements(reviewListLocator);

            for (WebElement element : reviewElements) {
                try {
                    Review review = new Review();
                    
                    // 1. 평점 추출: style 속성(width:X%)을 5점 만점으로 변환 (getDomAttribute 사용)
                    String style = element.findElement(By.cssSelector(".top_info .point_type_s .star_mask")).getDomAttribute("style"); 
                    if (style != null && style.contains("width:")) {
                        String widthPercent = style.substring(style.indexOf("width:") + 6, style.indexOf("%")).trim();
                        double percentage = Double.parseDouble(widthPercent);
                        double rating = (percentage / 100.0) * 5.0; 
                        review.setRating(rating);
                    }
                    
                    // 2. 작성자 추출
                    review.setAuthor(element.findElement(By.cssSelector(".top_info .name")).getText().trim());

                    // 3. 리뷰 본문 추출
                    String title = element.findElement(By.cssSelector(".rvw_atc .tit_W .tit")).getText().trim();
                    String body = element.findElement(By.cssSelector(".rvw_atc .atc")).getText().trim();
                    review.setComment(title + " " + body);
                    
                    // 4. 작성 날짜 추출
                    review.setDate(element.findElement(By.cssSelector(".top_info .date")).getText().trim().replace(".", "-")); 
                    
                    reviews.add(review);
                } catch (Exception e) {
                    // 개별 리뷰 스크래핑 오류는 건너뛰세요.
                }
                
                // 리뷰 갯수 제한 로직 (최대 10개)
                if (reviews.size() >= 10) {
                    System.out.println("리뷰 스크래핑 갯수(10개) 제한에 도달하여 루프를 중단합니다.");
                    break;
                }
            }

        } catch (Exception e) {
            System.err.println("리뷰 스크래핑 중 오류 발생 (URL: " + productDetailUrl + "): " + e.getMessage());
        } finally {
            if (driver != null) {
                driver.quit();
            }
        }

        return reviews;
    }
    
    /**
     * ⭐ 쇼핑몰별 가격 비교 데이터를 스크래핑하는 새로운 메서드 (div class=price-summary.txt 기반 로직)
     * 반환값: List<Map<String, Object>> - 프론트엔드와 쉽게 연동하기 위함
     */
    public List<Map<String, Object>> scrapeShopComparison(String productDetailUrl) {
        WebDriver driver = null;
        List<Map<String, Object>> shopComparisons = new ArrayList<>();

        try {
            driver = createWebDriver();
            // 다나와 상세 페이지로 이동
            driver.get(productDetailUrl);

            // Explicit Wait 시간 설정
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
            
            // 가격 비교 목록 요소가 나타날 때까지 대기 (CSS 선택자 수정)
            By shopListLocator = By.cssSelector(".box__mall-price .list-item");
            
            try {
                wait.until(ExpectedConditions.presenceOfElementLocated(shopListLocator));
            } catch (TimeoutException ex) {
                System.out.println("쇼핑몰별 가격 비교 목록 요소가 15초 내에 나타나지 않아 스크래핑을 종료합니다.");
                return shopComparisons;
            }

            // 모든 쇼핑몰 항목 엘리먼트 가져오기
            List<WebElement> shopElements = driver.findElements(shopListLocator);

            for (WebElement element : shopElements) {
                try {
                    String name = "";
                    String priceText = "";
                    String delivery = "";
                    String url = "";
                    
                    // 1. 쇼핑몰 이름 추출 (img alt 속성)
                    WebElement logoElement = element.findElement(By.cssSelector(".box__logo img"));
                    name = logoElement.getDomAttribute("alt");

                    // 2. 가격 추출 (숫자 부분만)
                    priceText = element.findElement(By.cssSelector(".box__price .text__num")).getText().replaceAll("[^0-9]", "");

                    // 3. 배송비 추출
                    delivery = element.findElement(By.cssSelector(".box__delivery")).getText().trim();
                    
                    // 4. 쇼핑몰 링크 추출 (getDomAttribute 사용)
                    url = element.findElement(By.cssSelector(".link__full-cover")).getDomAttribute("href");

                    if (!name.isEmpty() && !priceText.isEmpty() && !url.isEmpty()) {
                        Map<String, Object> shopData = new HashMap<>();
                        shopData.put("name", name);
                        // 가격을 Integer로 변환
                        shopData.put("price", Integer.parseInt(priceText)); 
                        shopData.put("delivery", delivery);
                        // 다나와 URL은 리다이렉션 URL이므로, 나중에 프론트에서 사용할 때 주의해야 합니다.
                        shopData.put("url", url); 
                        shopComparisons.add(shopData);
                    }
                } catch (Exception e) {
                    // 개별 쇼핑몰 정보 스크래핑 오류는 건너뛰세요.
                }
            }

        } catch (Exception e) {
            System.err.println("쇼핑몰별 가격 비교 스크래핑 중 오류 발생 (URL: " + productDetailUrl + "): " + e.getMessage());
        } finally {
            if (driver != null) {
                driver.quit();
            }
        }

        return shopComparisons;
    }
}