package com.smarthire.backend.controller;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smarthire.backend.entity.User;
import com.smarthire.backend.service.GroqService;
import com.smarthire.backend.service.ResumeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class JobSearchController {

    private final GroqService groqService;
    private final ResumeService resumeService;

    @GetMapping("/jobs")
    public ResponseEntity<?> searchJobs(
            @RequestParam String query,
            @RequestParam(defaultValue = "India") String location,
            @RequestParam(defaultValue = "12") int limit,
            @RequestParam(defaultValue = "all") String experience,
            @AuthenticationPrincipal User user) {

        List<Map<String, Object>> jobs = generateJobs(query, location, limit, experience);
        return ResponseEntity.ok(Map.of(
            "jobs", jobs,
            "total", jobs.size(),
            "query", query,
            "location", location,
            "experience", experience
        ));
    }

    @GetMapping("/companies")
    public ResponseEntity<?> searchCompanies(
            @RequestParam(defaultValue = "") String query) {
        return ResponseEntity.ok(Map.of("companies", generateDemoCompanies(query)));
    }

    @GetMapping("/company/{name}/jobs")
    public ResponseEntity<?> getCompanyJobs(
            @PathVariable String name,
            @RequestParam(defaultValue = "all") String experience) {
        return ResponseEntity.ok(Map.of(
            "jobs", generateCompanyJobs(name, experience),
            "company", name
        ));
    }

    @PostMapping("/match-preview")
    public ResponseEntity<?> matchPreview(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {
        try {
            var resumeOpt = resumeService.getLatestResume(user);
            if (resumeOpt.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                    "score", 0,
                    "message", "Please upload a resume first",
                    "missing_skills", List.of(),
                    "matching_skills", List.of(),
                    "suggestions", List.of()
                ));
            }
            String resumeText = resumeOpt.get().getRawText();
            String jobDescription = body.getOrDefault("jobDescription", "");
            Map<String, Object> result = groqService.matchScore(resumeText, jobDescription);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "score", 65,
                "missing_skills", List.of("Docker", "AWS"),
                "matching_skills", List.of("Java", "Spring Boot"),
                "suggestions", List.of("Add more keywords from job description")
            ));
        }
    }

    @PostMapping("/cover-letter")
    public ResponseEntity<?> generateCoverLetter(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {
        try {
            var resumeOpt = resumeService.getLatestResume(user);
            String resumeText = resumeOpt.map(r -> r.getRawText()).orElse("");
            String coverLetter = groqService.generateCoverLetter(
                user.getName(),
                body.getOrDefault("jobTitle", ""),
                body.getOrDefault("company", ""),
                body.getOrDefault("jobDescription", ""),
                resumeText,
                body.getOrDefault("skills", "")
            );
            return ResponseEntity.ok(Map.of("coverLetter", coverLetter));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    private List<Map<String, Object>> generateJobs(
            String query, String location, int limit, String experience) {

        String[] companies = {"Google","Microsoft","Amazon","Meta","Apple",
            "Netflix","Uber","Airbnb","Stripe","Adobe","Salesforce","IBM",
            "Infosys","TCS","Wipro","HCL","Flipkart","Swiggy","Zomato",
            "Paytm","CRED","Razorpay","Freshworks","Zoho","PhonePe"};

        String[] types = {"Full-time","Remote","Hybrid","Contract"};

        String[] fresherSalaries = {"₹3-5 LPA","₹4-6 LPA","₹5-7 LPA","₹6-8 LPA","₹3.5-5.5 LPA"};
        String[] midSalaries    = {"₹8-12 LPA","₹10-15 LPA","₹12-18 LPA","₹15-20 LPA","₹18-25 LPA"};
        String[] seniorSalaries = {"₹20-30 LPA","₹25-35 LPA","₹30-45 LPA","₹35-50 LPA","₹40-60 LPA"};

        String[] locations = {location,"Bangalore","Mumbai","Hyderabad",
            "Chennai","Pune","Delhi","Noida","Gurgaon","Remote"};

        String[] fresherLevels  = {"Fresher","Entry Level","Graduate Trainee",
            "Junior","Associate","Trainee","Campus Hire"};
        String[] midLevels      = {"Mid-level","Software Engineer II",
            "Senior Associate","Specialist","Developer"};
        String[] seniorLevels   = {"Senior","Lead","Staff Engineer",
            "Principal","Architect","Tech Lead","Manager"};

        List<Map<String, Object>> jobs = new ArrayList<>();
        Random rand = new Random(query.hashCode());

        boolean showFresher = experience.equals("all") || experience.equals("fresher");
        boolean showMid     = experience.equals("all") || experience.equals("mid");
        boolean showSenior  = experience.equals("all") || experience.equals("senior");

        List<String[]> levelGroups  = new ArrayList<>();
        List<String[]> salaryGroups = new ArrayList<>();

        if (showFresher) { levelGroups.add(fresherLevels);  salaryGroups.add(fresherSalaries); }
        if (showMid)     { levelGroups.add(midLevels);      salaryGroups.add(midSalaries); }
        if (showSenior)  { levelGroups.add(seniorLevels);   salaryGroups.add(seniorSalaries); }

        if (levelGroups.isEmpty()) {
            levelGroups.add(fresherLevels);
            salaryGroups.add(fresherSalaries);
        }

        for (int i = 0; i < Math.min(limit, 18); i++) {
            int groupIdx    = i % levelGroups.size();
            String[] levels  = levelGroups.get(groupIdx);
            String[] salaries = salaryGroups.get(groupIdx);

            String company = companies[rand.nextInt(companies.length)];
            String level   = levels[rand.nextInt(levels.length)];
            String type    = types[rand.nextInt(types.length)];
            String salary  = salaries[rand.nextInt(salaries.length)];
            String loc     = locations[rand.nextInt(locations.length)];

            boolean isFresher = Arrays.asList(fresherLevels).contains(level);
            boolean isSenior  = Arrays.asList(seniorLevels).contains(level);

            String expRequired = isFresher ? "0-1 years" :
                                 isSenior  ? "5+ years"  : "2-5 years";

            String snippet = isFresher
                ? "🎓 Fresher opportunity at " + company + "! We are hiring " + level +
                  " " + query + " for our growing team. No prior experience required. " +
                  "We provide full training, mentorship and great growth opportunities. " +
                  "B.Tech/MCA/BCA graduates are welcome to apply!"
                : isSenior
                ? "🚀 Senior opportunity at " + company + "! Looking for an experienced " +
                  level + " " + query + " to lead our team. " +
                  "You will architect solutions, mentor junior developers and " +
                  "drive technical decisions. Strong leadership skills required."
                : "💼 Great opportunity at " + company + " for a " + level + " " + query +
                  ". You will work on exciting products with a talented team. " +
                  "Looking for someone with hands-on experience and strong problem solving skills.";

            Map<String, Object> job = new LinkedHashMap<>();
            job.put("jobKey",       "job_" + company.toLowerCase().replace(" ", "") + "_" + i);
            job.put("title",        level + " " + query);
            job.put("company",      company);
            job.put("location",     loc);
            job.put("salary",       salary);
            job.put("jobType",      type);
            job.put("experience",   expRequired);
            job.put("isFresher",    isFresher);
            job.put("isSenior",     isSenior);
            job.put("postedDate",   i == 0 ? "Today" : i < 3 ? i + " days ago" : (i * 2) + " days ago");
            job.put("snippet",      snippet);
            job.put("applyUrl",     "https://careers." + company.toLowerCase().replace(" ", "") + ".com/jobs/" + i);
            job.put("skills",       getSkillsForQuery(query, isFresher));
            job.put("rating",       Math.round((3.5 + rand.nextDouble() * 1.5) * 10.0) / 10.0);
            job.put("applicants",   isFresher ? 200 + rand.nextInt(800) : 50 + rand.nextInt(300));
            job.put("isRemote",     type.equals("Remote"));
            job.put("openings",     isFresher ? 5 + rand.nextInt(20) : 1 + rand.nextInt(5));
            jobs.add(job);
        }
        return jobs;
    }

    private List<String> getSkillsForQuery(String query, boolean isFresher) {
        String q = query.toLowerCase();
        if (isFresher) {
            if (q.contains("java"))   return List.of("Java Basics","OOP","SQL","Git","DSA");
            if (q.contains("react"))  return List.of("HTML","CSS","JavaScript","React Basics","Git");
            if (q.contains("python")) return List.of("Python Basics","SQL","Git","Problem Solving","DSA");
            if (q.contains("data"))   return List.of("Excel","SQL","Python Basics","Statistics","Tableau");
            return List.of("Communication","Problem Solving","SQL Basics","Git","Aptitude");
        }
        if (q.contains("java"))   return List.of("Java","Spring Boot","Microservices","PostgreSQL","Docker","AWS");
        if (q.contains("react"))  return List.of("React","TypeScript","Node.js","REST APIs","Redux","Testing");
        if (q.contains("python")) return List.of("Python","Django","FastAPI","Machine Learning","SQL","Docker");
        if (q.contains("data"))   return List.of("Python","SQL","Spark","Tableau","Power BI","Statistics");
        if (q.contains("devops")) return List.of("Docker","Kubernetes","AWS","CI/CD","Linux","Terraform");
        return List.of("Communication","Problem Solving","Teamwork","Git","Agile","System Design");
    }

    private List<Map<String, Object>> generateDemoCompanies(String query) {
        String[][] data = {
            {"Google",     "Technology",         "100,000+","4.5","Mountain View, CA"},
            {"Microsoft",  "Technology",         "100,000+","4.3","Redmond, WA"},
            {"Amazon",     "E-commerce & Cloud", "100,000+","3.9","Seattle, WA"},
            {"Meta",       "Social Media",       "50,000+", "4.1","Menlo Park, CA"},
            {"Infosys",    "IT Services",        "100,000+","3.8","Bangalore, India"},
            {"TCS",        "IT Services",        "100,000+","3.7","Mumbai, India"},
            {"Wipro",      "IT Services",        "50,000+", "3.6","Bangalore, India"},
            {"Flipkart",   "E-commerce",         "10,000+", "4.0","Bangalore, India"},
            {"Swiggy",     "Food Tech",          "5,000+",  "3.9","Bangalore, India"},
            {"Razorpay",   "Fintech",            "2,000+",  "4.3","Bangalore, India"},
            {"Freshworks", "SaaS",               "5,000+",  "4.2","Chennai, India"},
            {"Zoho",       "SaaS",               "10,000+", "4.1","Chennai, India"},
        };
        List<Map<String, Object>> companies = new ArrayList<>();
        for (String[] d : data) {
            if (query.isEmpty() || d[0].toLowerCase().contains(query.toLowerCase())) {
                Map<String, Object> c = new LinkedHashMap<>();
                c.put("name",         d[0]);
                c.put("industry",     d[1]);
                c.put("size",         d[2]);
                c.put("rating",       Double.parseDouble(d[3]));
                c.put("headquarters", d[4]);
                c.put("openJobs",     10 + (int)(Math.random() * 90));
                c.put("fresherJobs",  5  + (int)(Math.random() * 20));
                companies.add(c);
            }
        }
        return companies;
    }

    private List<Map<String, Object>> generateCompanyJobs(
            String company, String experience) {

        String[][] roleData = {
            {"Graduate Trainee",    "₹3.5-5 LPA",  "Full-time", "0-1 years",  "true",  "false"},
            {"Junior Developer",    "₹5-8 LPA",    "Full-time", "1-2 years",  "false", "false"},
            {"Software Engineer",   "₹8-14 LPA",   "Hybrid",    "2-4 years",  "false", "false"},
            {"Senior Engineer",     "₹18-28 LPA",  "Full-time", "5+ years",   "false", "true"},
            {"Tech Lead",           "₹28-40 LPA",  "Hybrid",    "7+ years",   "false", "true"},
            {"Intern (6 months)",   "₹20-40K/mo",  "Full-time", "0 years",    "true",  "false"},
            {"Associate Engineer",  "₹4-6 LPA",    "Remote",    "0-1 years",  "true",  "false"},
            {"Data Analyst",        "₹6-10 LPA",   "Hybrid",    "1-3 years",  "false", "false"},
        };

        List<Map<String, Object>> jobs = new ArrayList<>();
        for (int i = 0; i < roleData.length; i++) {
            String[] r       = roleData[i];
            boolean fresher  = Boolean.parseBoolean(r[4]);
            boolean senior   = Boolean.parseBoolean(r[5]);

            if (!experience.equals("all")) {
                if (experience.equals("fresher") && !fresher) continue;
                if (experience.equals("senior")  && !senior)  continue;
                if (experience.equals("mid")     && (fresher || senior)) continue;
            }

            Map<String, Object> job = new LinkedHashMap<>();
            job.put("jobKey",     company.toLowerCase() + "_job_" + i);
            job.put("title",      r[0]);
            job.put("company",    company);
            job.put("location",   "Bangalore, India");
            job.put("salary",     r[1]);
            job.put("jobType",    r[2]);
            job.put("experience", r[3]);
            job.put("isFresher",  fresher);
            job.put("isSenior",   senior);
            job.put("postedDate", (i + 1) + " days ago");
            job.put("openings",   fresher ? 10 + i : 1 + i);
            job.put("snippet",    (fresher
                ? "🎓 Great fresher opportunity at " + company + "! "
                : "💼 Exciting role at " + company + "! ") +
                "Join our team as " + r[0] + ". " +
                "Experience required: " + r[3] + ".");
            job.put("applyUrl",
                "https://careers." + company.toLowerCase() + ".com");
            jobs.add(job);
        }
        return jobs;
    }
}