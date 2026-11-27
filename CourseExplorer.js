//====================Course=====Class=============================================
class Course
{
    constructor (data)
    {
        this.id=data.id || "Unknown ID";
        this.title=data.title || "Untitled";
        this.department=data.department || "Unknown";
        this.level=data.level || "N/A";
        this.credits=data.credits || "N/A";
        this.instructor=data.instructor || "Unknown";
        this.description=data.description || "No description";
        this.semester=data.semester || "N/A";
    }

    get getId()
    {
        return this.id;
    }

    get getTitle()
    {
        return this.title;
    }

    get getDepartment()
    {
        return this.department;
    }

    get getLevel()
    {
        return this.level;
    }

    get getCredits()
    {
        return this.credits;
    }


    get getInstructor()
    {
        return this.instructor;
    }


    get getDescription()
    {
        return this.description;
    }


    get getSemester()
    {
        return this.semester;
    }

    semesterSort(order)//receives the order that semester needs to be sorted in.
    {
        if (this.semester == "N/A" && order == "Semester (Latest first)")//if there is no semester and its latest first, return -infinity so that it is put at the end if the list
        {
            return -Infinity;
        }
        else if (this.semester == "N/A" && order == "Semester (Earliest first)")//if there is no semester and its earliest first, return infinity so that it is put at the end if the list
        {
            return Infinity;
        }
        //in the following lines, the year is obtained with.slice() and a digit is appended to the end to differentiate the months. This is returned as a number to sort with.
        //ex. Spring 2026 ===> 20260, Summer 2025 ===> 20251
        else if (this.semester.toLowerCase().includes("spring"))
        {
            return Number(this.semester.slice(this.semester.length-5,this.semester.length)+"0");
        }
        else if (this.semester.toLowerCase().includes("summer"))
        {
            return Number(this.semester.slice(this.semester.length-5,this.semester.length)+"1");
        }
        else if (this.semester.toLowerCase().includes("fall"))
        {
            return Number(this.semester.slice(this.semester.length-5,this.semester.length)+"2");
        }
        else if (this.semester.toLowerCase().includes("winter"))
        {
            return Number(this.semester.slice(this.semester.length-5,this.semester.length)+"3");
        }
    }

    get detailsHTML() 
    {
    return `
      <h3>${this.id}</h3>
      <p><strong>Title:</strong> ${this.title}</p>
      <p><strong>Department:</strong> ${this.department}</p>
      <p><strong>Level:</strong> ${this.level}</p>
      <p><strong>Credits:</strong> ${this.credits}</p>
      <p><strong>Instructor:</strong> ${this.instructor}</p>
      <p><strong>Semester:</strong> ${this.semester}</p>
      <p>${this.description}</p>`;
  }
}

//======================Foundational=====Setup======================================
let courses=[];
let selectedCourses=[];
let filter = [...document.querySelectorAll('.filter')];
let sort = document.querySelector("#sort");
sort.addEventListener("change",fillList);

//==============Loading=JSON=File==================================================
let fileInput =document.getElementById('fileInput');
let data=[];
let message =document.getElementById('message');
fileInput.addEventListener('change',load)
function load(event)
{
    const file=event.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
        
        try//try-catch that checks if a JSON file was inputted
        {
            data = JSON.parse(reader.result);
            message.innerText="File Accepted";
            message.style="color: lightgreen;";
        }
        catch (error)
        {
            reset();
            errorMess(1)
            return null;
        }  

        try//try-catch that checks if the JSON file is a filled array (not object or empty array) and that the objects have all required fields.
        {
            if (!Array.isArray(data) || data===null || data.length==0)
            {
                throw new Error("JSON not an array")
            }
            
            let requiredEl = ["id","title","department","level","credits","instructor","description","semester"]
            for (let x=0;x<data.length;x++)
            {
                const missing = requiredEl.filter(key => !Object.hasOwn(data[x],key))//adds any data field that is missing in any object from JSON
                if (missing.length>0)
                {
                    throw new Error("Missing field in object")
                }
            }
        }
        catch (error)
        {
            reset();
            errorMess(2)
            return null;
        }
        
        courses=data.map(item => new Course(item))
        reset()
        createFilters();
        fillList();
    }
    reader.readAsText(file); 
    
}

//======FILLING=====FILTERS=======================================================================================

function gatherInfo(label) //function that gathers all the possible pieces of information in the courses. Receives a String of one of the 4 filter labels.
{
    let possibleValues = new Set();
    for (let x=0; x<courses.length;x++)
    {
        if (label=="department")
        {
            possibleValues.add((courses[x]).getDepartment);
        }
        else if (label=="level")
        {
            possibleValues.add((courses[x]).getLevel);
        }
        else if (label=="credits")
        {
            possibleValues.add((courses[x]).getCredits);
        }
        else if (label=="instructor")
        {
            possibleValues.add((courses[x]).getInstructor);
        }
    }
    return possibleValues;
}

function createFilters() //function that populates the filters in the html file depending on the available info in the courses
{
    let filterValues = ["department", "level", "credits", "instructor"]
    for (let x=0;x<filter.length;x++)
    {
        
        filter[x].innerHTML = '<option value="All">All</option>';
        let fillFilter = gatherInfo(filterValues[x])
        for (let y of fillFilter)
        {
            filter[x].innerHTML = filter[x].innerHTML+`<option value="${y}">${y}</option>`;
        }
        
    }
    for (let x=0;x<filter.length;x++)
    {
        filter[x].addEventListener("change",fillList)
    }  
}

//===========================RESET================================================================================

function reset() //function that resets the entire page
{
    for (let x=0;x<filter.length;x++)
    { 
        filter[x].innerHTML = '';
    }
    document.querySelector(".right").innerHTML="";
    
    selectedCourses.length=0;

    let list = document.getElementById("selCourses")
    list.innerHTML = ""

    let results=document.getElementById("results");
    results.innerText=""
}


//====================LIST=======================================================================================

function fillList() //function that fills the list of selected courses depending on the filters and sort.
{
    selectedCourses = Array.from(courses);
    
    //filters the selected courses depending on the options chosen by the user
    if (filter[0].value != "All")
    {
        selectedCourses = selectedCourses.filter(item => item.getDepartment==filter[0].value)
    }
    if (filter[1].value != "All")
    {
        selectedCourses = selectedCourses.filter(item => item.getLevel==filter[1].value)
    }
    if (filter[2].value != "All")
    {
        selectedCourses = selectedCourses.filter(item => item.getCredits==filter[2].value)
    }
    if (filter[3].value != "All")
    {
        selectedCourses = selectedCourses.filter(item => item.getInstructor==filter[3].value)
    }

    //sorts the selected courses depending on the option chosen by the user
    if (sort.value=="ID (A-Z)")
    {
        selectedCourses.sort((a,b) => a.getId.toLowerCase().localeCompare(b.getId.toLowerCase()));
    }
    else if (sort.value=="ID (Z-A)")
    {
        selectedCourses.sort((a,b) => b.getId.toLowerCase().localeCompare(a.getId.toLowerCase()));
    }
    else if (sort.value=="Title (A-Z)")
    {
        selectedCourses.sort((a,b) => a.getTitle.toLowerCase().localeCompare(b.getTitle.toLowerCase()));
    }
    else if (sort.value=="Title (Z-A)")
    {
        selectedCourses.sort((a,b) => b.getTitle.toLowerCase().localeCompare(a.getTitle.toLowerCase()));
    }
    else if (sort.value=="Semester (Earliest first)")
    {
        selectedCourses.sort((a,b) => a.semesterSort(sort.value) - b.semesterSort(sort.value));
    }
    else if (sort.value=="Semester (Latest first)")
    {
        selectedCourses.sort((a,b) => b.semesterSort(sort.value) - a.semesterSort(sort.value));
    }
  

    
    //fills the list in the html file
    let list = document.getElementById("selCourses")
    list.innerHTML = ""
    for (let y of selectedCourses)
    {
        list.innerHTML = list.innerHTML+`<option id="${y.getId}" value="${y.getId}">${y.getId}</option>`
    }
    list.addEventListener("change",displayInfo)
    
    let results=document.getElementById("results");
    results.innerText=`${selectedCourses.length} result(s) found`;
}



//=================DISPLAY=======INFO=======================================


function displayInfo() //function that displays the information of the selected course from the list.
{
    let list = document.getElementById("selCourses")
    let course = selectedCourses.filter( key => key.getId==list.value)
    document.querySelector(".right").innerHTML=course[0].detailsHTML;
}




//====================ERROR=====MESSAGE=================================================
function errorMess(key) //function that changes the error message depending on what error occured relating to the JSON file.
{
    reset()
    message.style="color: red;";
    if (key==1) //if the file that was inputted cannot be read as a JSON file
    {
        message.innerText="Invalid File Type";
    }
    else if (key==2)//if the file that was inputted is not formatted properly (array of correctly formatted objects).
    {
        message.innerText="JSON In Incorrect Format";
    }
}

